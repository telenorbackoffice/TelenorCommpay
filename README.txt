Deploy: drag this folder into Netlify (or connect a repo). In Site settings > Environment variables add:
ADMIN_USER, ADMIN_PASS, GMAIL_USER=telenor.servicecentre@gmail.com, GMAIL_APP_PASSWORD (Gmail app password). Redeploy.
Monthly: Uploads tab > download templates > upload employee data, goals file, store data, optional chargebacks.
Saved months are stored in Netlify Blobs (shared across devices); if that is unavailable the tool falls back to this browser and says so next to the Save button.
Accounts: the Admin login comes from ADMIN_USER / ADMIN_PASS. Admin creates view-only accounts in the Users tab (passwords are stored hashed in Netlify Blobs).
Emails: link names to addresses in Settings > Email directory; emails are sent as HTML tables from GMAIL_USER.
Access levels (Users tab): View only, Can edit, Can edit and send emails. Only the Admin can manage accounts. If two editors save the same month, the last save wins.
Goals: edit employee and store goals in the Employee goals / Store goals tabs; edits are saved with the month and flow into commission, manager/Naveed pay and emails.
Tabs: in Users, tick which tabs each person can see. This controls the menu only; the month's data is still loaded in the browser for any signed-in user.
