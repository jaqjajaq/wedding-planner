# Setup guide

From a fresh computer to a test payment. Never commit keys or paste them into chats.

## 1. Run it locally

You need [Node.js](https://nodejs.org) 24 and [pnpm](https://pnpm.io/installation).

    pnpm install
    pnpm dev

`pnpm dev` runs the pages only, with the planner open at `/planner/`. Checkout needs the server functions (see [Test locally](#test-locally)).

## 2. Ganap (payments)

Do this first, because accounts are reviewed. Docs: https://ganap.net/docs/

1. Apply with **Get Started** ([account guide](https://ganap.net/docs/getting-started/)). After review you get an email link to finish signing up. The link expires after seven days.
2. Turn on **Test mode** at the bottom of the sidebar ([test mode](https://ganap.net/docs/test-mode/)).
3. Go to **Projects → New Project** and choose **Payment Portal** ([guide](https://ganap.net/docs/payment-pages/portal/)). If it is not listed, ask your account manager to enable it. The type cannot be changed later.
4. Note the project's **UUID** and **signing secret**. You set its callback URL in step 5.

## 3. Resend (email)

1. [Sign up](https://resend.com/signup) and create an API key.
2. Without your own domain, set `EMAIL_FROM` to `Bloom <onboarding@resend.dev>`. Resend then [only delivers to your own address](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain), so use that email when testing.
3. Before selling, [verify a domain](https://resend.com/docs/add-a-domain) and use an address on it in `EMAIL_FROM`.

## 4. Vercel (hosting)

1. [Sign up with GitHub](https://vercel.com/signup).
2. Add a new project and import this repository. Keep the detected **Vite** preset and its build settings (`vercel.json` sets the build command).
3. Add these environment variables:

| Name | Value |
| --- | --- |
| `GANAP_PROJECT_UUID` | From the Ganap project |
| `GANAP_SECRET_KEY` | The project's signing secret |
| `RESEND_API_KEY` | From Resend |
| `EMAIL_FROM` | `Bloom <onboarding@resend.dev>` for testing |
| `ACCESS_SECRET` | A long random string, see below |
| `APP_URL` | The site's address, for example `https://your-app.vercel.app` |

Make `ACCESS_SECRET` with:

    node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

Changing it later breaks every access link already sent.

4. Deploy. If you did not know the address for `APP_URL` before, set it now and **redeploy**. Variable changes only apply to new deployments.

Use the **production** address everywhere. Preview addresses are protected by Vercel, so Ganap cannot call them.

## 5. Connect Ganap to the site

In the Ganap project, set the callback URL to:

    https://your-app.vercel.app/api/ganap-webhook

## 6. Make a test payment

1. In a private window, open your site, then add `/planner/` to the address. You should be sent back to the landing page.
2. Buy with the email you used for Resend.
3. On Ganap's payment page, press **Simulate successful payment**.
4. Open the link in the email. The planner opens in that browser.

## Test locally

Copy `.env.example` to `.env.local`, fill it in with `APP_URL=http://localhost:3000`, then run:

    pnpm dlx vercel dev

Checkout works, but Ganap cannot reach your computer, so no email is sent. Test the full flow and the planner's access check on Vercel. `pnpm preview` does not run the check.

## Before taking real money

- Get your Ganap account approved, turn test mode off and create a **live** Payment Portal project. Put its UUID, secret and callback URL in place of the test ones.
- Verify your domain in Resend.
- Move to Vercel Pro. The free Hobby plan is for [non-commercial use](https://vercel.com/legal/terms).
- Set your price in `src/price.ts` (₱999 is a placeholder, and Ganap's minimum is ₱200) and replace the landing page text.

## If something fails

| Problem | Check |
| --- | --- |
| "The payment could not be started" | The Vercel function logs for `/api/checkout`, the UUID and secret, and that the project is a Payment Portal |
| Paid, but no email | Vercel logs for `/api/ganap-webhook`, the callback URL, and the Resend key and sender |
| "This access link is not valid" | The whole link was copied, and `ACCESS_SECRET` has not changed |
| "Open the planner" returns to the landing page | Open the emailed link again in that browser, and check that cookies are allowed |

## Known limits

- A buyer can share their access link, and it works for whoever opens it.
- Planner data stays in one browser. Back it up with **Data** in the app. Opening the access link on another device unlocks it but does not move the data.
- There is no database, so access cannot be cancelled for one buyer.
