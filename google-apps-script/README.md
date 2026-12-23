# Contact form with Google Apps Script

The contact page posts the form to a small Google Apps Script web app, which emails you the
message. No server and no third-party form service (so no sign-up or captcha).

## Setup (about 3 minutes)

1. Open https://script.google.com signed in as the Google account that should receive the messages,
   and press **New project**.
2. Delete the sample code and paste the whole of `Code.gs` from this folder.
3. Press **Deploy > New deployment**, choose the type **Web app**, and set:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Press **Deploy**, approve the permissions (Google shows "unverified app" because it is your own
   script: Advanced > Go to project), then copy the **Web app URL** (it ends in `/exec`).
5. In the site folder, create `.env.production` (and `.env.local` to try it while developing):

   ```
   VITE_CONTACT_ENDPOINT="https://script.google.com/macros/s/XXXX/exec"
   ```

6. Rebuild (`npm run build`) and upload `dist/` again. The value is baked in at build time.

## Protection built into the script

| Threat | What stops it |
| --- | --- |
| Email header injection (`Bcc:` tricks in name or address) | Line breaks and control characters are removed from every single-line field; the address must be valid |
| Disguised text (right-to-left override, zero-width characters) | Removed from all fields. Joiners that Arabic, Persian and Indic scripts need are kept |
| Flooding and spam | One message a minute per sender, identical messages ignored for an hour, 20 an hour in total, and 10 emails of Gmail's daily quota always kept for you |
| Bots posting directly | A hidden decoy field (`hp`) and the time the form was open (`t`, at least 3 seconds) are checked. The page also waits a minute between messages and ignores double clicks. **Update the script and rebuild the site together:** a page built before this change sends no `t`, and the new script rejects it |
| Oversized or malformed requests | Dropped before parsing (20,000 characters); name 100, address 150, message 5,000 |
| Script or HTML in your inbox | Mail is plain text only |
| Mail sent to someone else | The recipient is fixed in the script; a request cannot change it |
| Leaking details | Replies are only a short code, and real errors stay in your Executions log |
| Too many permissions | The script only sends mail |

Any language works: text is kept as Unicode. Subjects are in Arabic or English by the page's
language; add another entry to `SUBJECT_PREFIX` for more.

## Limits you should know about

- Apps Script cannot see which website a request came from, so it cannot block other sites from
  calling the address. The limits above are what keep abuse small. If it is ever abused, create a
  **New deployment** (new address) and update `.env.production`.
- The page reads the script's reply: "sent" only when the script accepted the message, and a clear
  note when a limit held it back. When testing, remember the limits: the same address can send
  once a minute, and the exact same message is ignored for an hour, so change the text each time.
  Check your inbox (and spam folder the first time).
- Gmail limits scripts to about 100 emails a day on a free account, which is plenty for a portfolio.

## Changing the script

After changing `Code.gs`, use **Deploy > Manage deployments > Edit > New version**. The `/exec`
address stays the same. Without a new version, the published script stays the old one.
