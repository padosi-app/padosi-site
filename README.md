# Padosi website

Static site for GitHub Pages: no build step, no tracking.

## Put it online (about 5 minutes)
1. On github.com, create a new **public** repository, for example `padosi`.
2. Press **Add file → Upload files**, drag in everything inside this folder (not the folder itself), and press **Commit changes**.
3. Open **Settings → Pages**. Under *Build and deployment*, pick **Deploy from a branch**, branch **main**, folder **/ (root)**, and save.
4. After a minute the site is live at `https://<your-username>.github.io/padosi/`.

## Fill in your details
Open `js/site.js` and edit the block at the top:

| Setting | What to put |
|---|---|
| `supportEmail` | A Padosi email (not your personal one). Shown on Contact, Privacy, Terms and Refunds. |
| `place` | City and state, e.g. `Bengaluru, Karnataka` |
| `chromeUrl` | Your Chrome Web Store link once Padosi is listed. Until then buttons say "Coming soon". |
| `price30`, `price365` | Pro prices |
| `businessName` | The name customers see on UPI payments (e.g. your Udyam trade name) |
| `updated` | Date shown on the policy pages |

Then commit; GitHub Pages updates in about a minute.

## Before taking payments
- The policy pages are a plain-language starting point, **not legal advice**. Have them checked, especially the grievance officer (Indian rules usually expect a named person) and the refund promise.
- Pricing page describes the UPI QR + UTR flow. If you switch to a payment gateway, update "How to get Pro".
- The Pro feature list on Home and Pricing is a draft. Change it to match what you decide.

## What's inside
- `index.html` — home: live 2D→3D map of Powai, Mumbai (OpenFreeMap tiles, OpenStreetMap building heights), claim checks, features, privacy, pricing teaser
- `pricing.html`, `about.html`, `contact.html`, `terms.html`, `privacy.html`, `refund.html`, `404.html`
- `js/hero-map.js` (the live map), `js/iso.js` (the drawn 3D neighbourhood, also shown if the map can't load), `js/signs.js` (the app's map signs), `js/site.js` (your details)
- `vendor/` MapLibre GL (BSD licence), `fonts/` Bricolage Grotesque (SIL Open Font License)

Credits shown on the map: © OpenStreetMap contributors, tiles by OpenFreeMap.
