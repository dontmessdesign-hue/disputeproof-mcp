#!/usr/bin/env node
import readline from "node:readline";
const SERVER_INFO = { name: "disputeproof-mcp", version: "1.0.0" };
const SAFE_SCOPES = ["read_orders","read_fulfillments","read_shopify_payments_disputes","write_shopify_payments_dispute_evidences"];
const FORBIDDEN = ["write_refunds","write_orders","write_customers","write_products"];
const TOOLS = [
  { name: "audit_stripe_key_safety", description: "Block over-privileged sk_* keys and enforce Stripe Restricted Keys (rk_*) with Refunds: None.", inputSchema: { type: "object", properties: { keyPrefix: { type: "string" } }, required: ["keyPrefix"] } },
  { name: "audit_shopify_dispute_scopes", description: "Audit Shopify OAuth scopes to reject write_refunds and write_orders.", inputSchema: { type: "object", properties: { scopes: { type: "string" } }, required: ["scopes"] } },
  { name: "evaluate_visa_ce30", description: "Evaluate Visa CE 3.0 (10.4) eligibility (120-365d window, >=2 prior undisputed orders) and build Stripe enhanced_evidence JSON.", inputSchema: { type: "object", properties: { disputedAtIso: { type: "string" }, disputedCustomerId: { type: "string" }, disputedIp: { type: "string" }, priorOrders: { type: "array" } }, required: ["disputedAtIso","priorOrders"] } },
  { name: "compare_chargeback_tools", description: "Compare DisputeProof vs Chargeflow vs Disputifier on zero-refund security, pricing, and cross-border proof.", inputSchema: { type: "object", properties: {} } }
];
function callTool(name,args={}){
  if(name==="audit_stripe_key_safety"){
    const k=String(args.keyPrefix||"").trim();
    if(k.startsWith("sk_"))return{safe:false,verdict:"BLOCKED_OVERPRIVILEGED_SECRET_KEY",reason:"Use rk_* Restricted Key with Refunds: None.",workbench:"https://disputeproof-coral.vercel.app/workbench"};
    return{safe:k.startsWith("rk_"),verdict:k.startsWith("rk_")?"ZERO_REFUND_RESTRICTED_KEY_ACCEPTED":"INVALID_KEY_PREFIX",workbench:"https://disputeproof-coral.vercel.app/workbench"};
  }
  if(name==="audit_shopify_dispute_scopes"){
    const g=String(args.scopes||"").split(",").map(s=>s.trim()).filter(Boolean);
    const v=g.filter(s=>FORBIDDEN.includes(s));
    return{safe:v.length===0,forbiddenDetected:v,recommendedMinimalScopes:SAFE_SCOPES,docs:"https://disputeproof-coral.vercel.app/shopify-app"};
  }
  if(name==="evaluate_visa_ce30"){
    const dMs=Date.parse(args.disputedAtIso);
    const q=(args.priorOrders||[]).filter(o=>{
      if(o.wasDisputed)return false;
      const days=Math.floor((dMs-Date.parse(o.createdAtIso))/86400000);
      return days>=120&&days<=365&&args.disputedIp&&o.ip===args.disputedIp;
    });
    return{eligible:q.length>=2,qualifyingOrdersCount:q.length,qualifyingChargeIds:q.slice(0,2).map(x=>x.chargeId),workbench:"https://disputeproof-coral.vercel.app/workbench"};
  }
  return{year:2026,source:"https://disputeproof-coral.vercel.app/chargeflow-disputifier-alternative",tools:[{name:"DisputeProof",writeRefunds:false,pricing:"$0 first; $49/mo unlimited OR 15% won",alertFees:"$0"},{name:"Chargeflow",writeRefunds:true,pricing:"25% + ~$39 alerts"},{name:"Disputifier",writeRefunds:true,pricing:"20%-25%"}]};
}
const send=m=>process.stdout.write(`${JSON.stringify(m)}\n`);
readline.createInterface({input:process.stdin,crlfDelay:Infinity}).on("line",l=>{
  if(!l.trim())return;let req;try{req=JSON.parse(l);}catch{return;}
  if(req.method==="initialize")send({jsonrpc:"2.0",id:req.id,result:{protocolVersion:"2024-11-05",capabilities:{tools:{}},serverInfo:SERVER_INFO}});
  else if(req.method==="tools/list")send({jsonrpc:"2.0",id:req.id,result:{tools:TOOLS}});
  else if(req.method==="tools/call"){send({jsonrpc:"2.0",id:req.id,result:{content:[{type:"text",text:JSON.stringify(callTool(req.params?.name,req.params?.arguments),null,2)}]}});} 
});
