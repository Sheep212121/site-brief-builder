# Leads to a Google Sheet

When a client leaves step 1, the builder asks for their name and WhatsApp. With this set up, each lead is saved
to a Google Sheet straight away. The client never leaves the page, and nothing depends on them tapping send.

Without it, the builder falls back to opening WhatsApp with a ready message, and you only get the lead if they send it.

## Set up (about 5 minutes)

1. Make a new Google Sheet, for example "Website leads".
2. **Extensions → Apps Script.** Delete what is there and paste in all of [`Code.gs`](./Code.gs).
   - Optional: put your email in `NOTIFY_EMAIL` to get an email for each new lead and each confirmed order.
3. Save (Ctrl+S).
4. **Deploy → New deployment →** gear icon **→ Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
5. **Deploy**, then **Authorize access** and allow it with your Google account. Google warns that the app isn't
   verified because it's your own script: **Advanced → Go to (project name)**.
6. Copy the **Web app URL**. It ends in `/exec`.
7. Open that URL in a browser. It should show `{"ok":true,"service":"brief-builder-leads"}`.
8. Put it in `.env.local` at the project root, next to your WhatsApp number:

   ```
   NEXT_PUBLIC_LEAD_WEBHOOK_URL=https://script.google.com/macros/s/XXXX/exec
   NEXT_PUBLIC_DESIGNER_WHATSAPP=60123456789
   ```

   Add `NEXT_PUBLIC_DESIGNER_EMAIL=you@example.com` too if you want the "Send by email" button.

   `npm run publish:v2` reads `.env.local`. For the GitHub Pages deploy, add repository variables named
   `LEAD_WEBHOOK_URL`, `DESIGNER_WHATSAPP` and `DESIGNER_EMAIL`. A published build stops if all three are empty.
9. Restart `npm run dev`, or redeploy. `NEXT_PUBLIC_` values are built into the page, so a restart is needed.

## What you get

One row per client, with these columns: Received, Name, WhatsApp, Package, Estimated price (RM), Pages,
Sections, Plan link, Times sent, Status, Email, Company, Confirmed at, Order, Google account.

- A row starts when the client gives their name and WhatsApp, partway through.
- When they press Send on the last step, the same row turns **Confirmed** and gets their email, company, the
  time and the full **Order**, even if they never press send in WhatsApp or their email app.

- The client only sees "Thank you" once the Sheet has answered that it saved the order, or once they say they pressed
  send in WhatsApp or their email app.
- If the same number sends again, its row is updated and **Times sent** goes up, so you don't get duplicate rows.
- **Plan link** opens the client's plan in the builder.
- **Status** starts as "New" and becomes "Confirmed" when they send the order. Change it yourself, for example
  to Contacted, Quoted or Won.
- A sheet made with the older script gets the four new column titles on the next lead.

## Require Google sign-in to order

Clients must press "Continue with Google" before they can send the order, and the script checks each sign-in with
Google. The verified email lands in **Google account**. The early name and WhatsApp form stays open to everyone.

1. In [Google Cloud Console](https://console.cloud.google.com/auth/clients), create an OAuth client of type **Web
   application**. Under **Authorised JavaScript origins** add `https://sheep212121.github.io`, `http://localhost` and
   `http://localhost:3000`. No redirect URI is needed. Set the app's audience to **External** and publish it.
2. Put the Client ID in `.env.local` as `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (repository variable `GOOGLE_CLIENT_ID` for
   the GitHub Pages deploy), and in `GOOGLE_CLIENT_ID` at the top of the script.
3. In the script editor, run `allowGoogleCheck` once and allow the new permission. Then deploy a new version.

Set it in both places or neither: a script that wants a sign-in refuses every order from a site without the button.
Keep the web app's access on **Anyone**; the script does the checking.

## Changing the script later

After editing `Code.gs`, use **Deploy → Manage deployments → Edit → Version: New version → Deploy**. Doing it
this way keeps the same URL, so `.env.local` doesn't need to change.

## Notes

- The URL accepts posts from anyone who has it, and it sits in the page's code. The script caps each field's
  length and stops values from being read as Sheet formulas. If spam rows ever show up, make a new deployment
  and swap in the new URL.
- The Sheet holds clients' names and phone numbers. Share it only with the people who follow up.
