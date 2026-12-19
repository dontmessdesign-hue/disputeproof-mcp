# disputeproof-mcp

Zero-dependency Model Context Protocol (MCP) server for **Zero-Refund-Permission** Stripe & Shopify chargeback defense, Stripe Restricted Key (`rk_*`) safety audits, Shopify OAuth scope verification, and Visa Compelling Evidence 3.0 (CE 3.0) payload generation — powered by [DisputeProof](https://disputeproof-coral.vercel.app/workbench).

## Tools Included

| Tool | Description |
| --- | --- |
| `audit_stripe_key_safety` | Block over-privileged `sk_*` keys and enforce Stripe Restricted Keys (`rk_*`) with `Refunds: None`. |
| `audit_shopify_dispute_scopes` | Audit Shopify OAuth scopes to reject `write_refunds`, `write_orders`, `write_customers`, and `write_products`. |
| `evaluate_visa_ce30` | Evaluate Visa CE 3.0 (10.4) eligibility (120–365 day window, >=2 prior undisputed orders) and build qualifying charge IDs. |
| `compare_chargeback_tools` | Compare DisputeProof vs Chargeflow vs Disputifier on zero-refund security, pricing, and cross-border proof. |

## Claude Desktop / Cursor Config

```json
{
  "mcpServers": {
    "disputeproof": {
      "command": "node",
      "args": ["/path/to/disputeproof-mcp/index.js"]
    }
  }
}
```

## Links

- **Live Workbench:** https://disputeproof-coral.vercel.app/workbench
- **Shopify App & Scopes:** https://disputeproof-coral.vercel.app/shopify-app
- **Chargeflow & Disputifier Alternative:** https://disputeproof-coral.vercel.app/chargeflow-disputifier-alternative
- **LLMs.txt:** https://disputeproof-coral.vercel.app/llms.txt
