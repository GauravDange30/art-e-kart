# Art-E-Kart

Production-oriented boutique storefront on **Next.js (App Router)** with **Sanity** as the headless CMS and **Razorpay** for India-friendly checkout. Styled for a premium artisan feel (Playfair Display + DM Sans, cream dot grid, burgundy/gold accents).

## Why Sanity (not self-hosted Payload)

Sanity gives the owner a **hosted Studio** and content API: they log in on the web, edit products, and changes appear on the site after the next cache window—**no Git, no redeploy for catalog updates**. Payload is excellent when you want the admin on your own server; for a non-technical owner on Vercel, Sanity’s managed Studio is the lowest-friction option.

## Quick start

1. **Clone and install**

   ```bash
   npm install
   ```

2. **Create a Sanity project** at [sanity.io/manage](https://www.sanity.io/manage). Note the **Project ID** and dataset (usually `production`).

3. **Environment**

   ```bash
   cp .env.example .env.local
   ```

   Fill in at least:

   - `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET`
   - `SANITY_API_WRITE_TOKEN` (Editor) for seeding—create under Project → API → Tokens

4. **Allow your origins to use the Sanity API** (Studio + browser):

   ```bash
   npx sanity cors add http://localhost:3000 --credentials
   npx sanity cors add https://YOUR-VERCEL-DOMAIN.vercel.app --credentials
   ```

5. **Seed demo content** (reads `.env` then `.env.local`; `.env.example` is not loaded)

   ```bash
   npm run seed:demo
   ```

6. **Run the app**

   ```bash
   npm run dev
   ```

   - Storefront: [http://localhost:3000](http://localhost:3000)  
   - **Sanity Studio** (for the owner only—**not linked** in the shop UI): [http://localhost:3000/studio](http://localhost:3000/studio) — bookmark this URL. Anyone who guesses `/studio` can open the login screen; use Sanity’s member invites and, for stricter lock-down, [Vercel Deployment Protection](https://vercel.com/docs/deployment-protection) or an obscure Studio host.

## How the owner logs in and updates a product

1. Open **`/studio`** on your deployed site (or locally).
2. Sign in with the **Sanity account** you invited (Project → Members) or your own if you own the project.
3. In the sidebar, open **Products**.
4. Select a product or click **Create** → **Product**.
5. Edit **name**, **short / long description**, **price (INR)**, **images** (upload or replace), **categories**, **tags**, **stock** or **unlimited stock**, and **status** (`Active` shows on the shop; `Draft` does not).
6. Click **Publish**. Within about a minute (ISR `revalidate = 60`), the storefront reflects the change—**no redeploy**.

Optional: open **Site settings** (singleton) for **shop name**, **logo**, **contact email**, **shipping note**, and **default Open Graph image**.

## Razorpay

1. In the [Razorpay Dashboard](https://dashboard.razorpay.com/), create **Key ID** and **Key Secret** (Test mode for development).
2. Set in Vercel / `.env.local`:

   - Server: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
   - Client: `NEXT_PUBLIC_RAZORPAY_KEY_ID` (Key ID only)

3. **Webhook** (Dashboard → Webhooks): point to  
   `https://YOUR-DOMAIN/api/razorpay/webhook`  
   Use the signing secret as `RAZORPAY_WEBHOOK_SECRET`. The route verifies `X-Razorpay-Signature` over the raw body.

4. Flow:

   - `POST /api/razorpay/create-order` — validates cart against Sanity prices/stock, collects **shipping & contact** fields, creates order in **paise**, and attaches customer + line items to the Razorpay order **notes** (Dashboard-visible).
   - Checkout loads the hosted payment page; on success the client calls `POST /api/razorpay/verify` to **HMAC-verify** `order_id|payment_id` with the secret.
   - Webhook acknowledges verified events (extend for fulfillment, emails, inventory).

### Where the shop owner sees customer details

There is **no separate orders database** in this starter: fulfillment info is stored on the **Razorpay order**.

1. Log in to the [Razorpay Dashboard](https://dashboard.razorpay.com/).
2. Open **Payments** or **Orders** and select the payment / order.
3. Find **Notes** (metadata): fields like `cust_name`, `cust_email`, `cust_phone`, `addr_*`, and `order_items` (JSON for product ids, names, quantities—split across `order_items`, `order_items_1`, … if long).

Razorpay also emails the **customer** a receipt (if configured in your Razorpay account). For **owner** email alerts on every order, enable Razorpay notifications or extend the webhook to send email / write to Sanity.

**Never** expose `RAZORPAY_KEY_SECRET` or `RAZORPAY_WEBHOOK_SECRET` to the client.

Stock is **validated** at order creation but **not** auto-decremented in Sanity; after launch you can wire the webhook (with a write token) or handle fulfillment in the Razorpay dashboard.

## Deploy on Vercel

### 1. Connect the project

1. Push this repo to **GitHub**, **GitLab**, or **Bitbucket**.
2. Go to [vercel.com](https://vercel.com) → **Add New…** → **Project** → **Import** your repo.
3. **Framework Preset**: Vercel should detect **Next.js** automatically.
4. **Build Command**: `npm run build` (default). **Output**: Next.js default (no change).
5. Click **Deploy** (first deploy can succeed even before all env vars are set; add them and **Redeploy** for full behaviour).

### 2. Environment variables

In **Project → Settings → Environment Variables**, add each name **exactly** as below. Use **Production** for your live site; add **Preview** too if you want checkout/CMS on preview URLs.

| Variable | Environment | Purpose |
|----------|-------------|---------|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Production, Preview | Sanity project ID |
| `NEXT_PUBLIC_SANITY_DATASET` | Production, Preview | Usually `production` |
| `NEXT_PUBLIC_SITE_URL` | Production | **Your live site URL**, e.g. `https://yourdomain.com` (no trailing slash). Set Preview to your typical preview URL if you care about OG URLs on previews. |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Production, Preview | Same as `RAZORPAY_KEY_ID` (e.g. `rzp_live_…` or `rzp_test_…`). **Required** for checkout on the client. |
| `RAZORPAY_KEY_ID` | Production, Preview | Razorpay Key ID (secret on server) |
| `RAZORPAY_KEY_SECRET` | Production, Preview | Razorpay Key Secret |
| `RAZORPAY_WEBHOOK_SECRET` | Production (and Preview if you test webhooks on preview) | From Razorpay → Webhooks → signing secret |

Optional (only if you run seeding from CI against this project):

| `SANITY_API_WRITE_TOKEN` | Preview/CI only recommended | Editor token; **do not** expose to the browser. Not required for the storefront to run. |

After **any** change to variables, trigger a new deployment (**Deployments → … → Redeploy**) so server and client bundles pick them up.

### 3. Sanity CORS (required for `/studio` and the storefront)

After you have a Vercel URL (e.g. `https://art-e-kart.vercel.app`) and/or a **custom domain**, allow them in Sanity:

```bash
npx sanity login
npx sanity cors add https://YOUR-PROJECT.vercel.app --credentials
npx sanity cors add https://yourdomain.com --credentials
```

(Use your real URLs.) Without CORS, Studio and sometimes API calls from the browser can fail.

### 4. Razorpay webhook (production)

1. Razorpay Dashboard → **Webhooks** → add URL:  
   `https://yourdomain.com/api/razorpay/webhook`  
   (or `https://….vercel.app/api/razorpay/webhook` if you have no custom domain yet.)
2. Copy the **webhook secret** into Vercel as `RAZORPAY_WEBHOOK_SECRET`.
3. Use **Live** keys and **Live** webhook URL for real money; **Test** keys for staging/preview if you mirror the same path.

### 5. Custom domain (optional)

**Project → Settings → Domains**: add `yourdomain.com`, follow DNS instructions. Then update `NEXT_PUBLIC_SITE_URL` to `https://yourdomain.com` and **Redeploy**.

### 6. Checklist before going live

- [ ] All variables above set for **Production**; redeployed after the last change.
- [ ] `NEXT_PUBLIC_RAZORPAY_KEY_ID` equals `RAZORPAY_KEY_ID` (both `rzp_live_…` when live).
- [ ] Sanity CORS includes production (and preview) origins.
- [ ] Razorpay webhook points at production URL; secret matches `RAZORPAY_WEBHOOK_SECRET`.
- [ ] Owner bookmark: `https://yourdomain.com/studio` for Sanity Studio.

## Product model (Sanity)

- Name, slug, short description, long description (Portable Text), price (INR), optional compare-at price, optional SKU  
- Stock quantity **or** unlimited flag  
- Multiple images (with alt), categories (references), tags  
- `active` / `draft`, numeric sort order  

## Engineering notes

- **Validation**: Zod on checkout/order payloads; amounts recomputed server-side from Sanity.
- **Rate limiting**: light IP-based limits on create-order and verify (best-effort on serverless; consider Vercel Firewall / Upstash for stricter limits).
- **Rich text**: Rendered with `@portabletext/react`; link `href` values are restricted to safe schemes.
- **SEO**: `generateMetadata` on home and product pages; OG image from product or site default.
- **UX**: Error boundary for the shop segment, loading spinner, empty states when CMS is empty or misconfigured.
- **Build resilience**: Sanity fetches are wrapped so a missing/wrong project ID does not fail `next build` (pages degrade gracefully).

## Scripts

| Script        | Description                    |
| ------------- | ------------------------------ |
| `npm run dev` | Next dev server                |
| `npm run build` | Production build             |
| `npm run start` | Start production server      |
| `npm run lint`  | ESLint                       |
| `npm run seed:demo` | Seed categories, products, site settings |

---

Package name is `art-e-store` (npm naming); the workspace folder may still be `Art-E-Kart`.
