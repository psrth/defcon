# billing-api

A small billing service. Customers sign up, pay and export invoices, redeem coupons, and share statements. Staff use the admin routes.

Run it with `bun src/server.ts`. It listens on port 3000 (or `PORT`) and keeps its data in memory. Set `WEBHOOK_SECRET` to accept payment webhooks.
