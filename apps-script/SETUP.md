# Connect the report link to a private Google Sheet

This takes about 10 minutes, once, in Taj's own Google account. Nobody else needs access.

1. Make a new Google Sheet named "Lyari Open Map reports". Keep it private.
2. In the Sheet, open Extensions > Apps Script.
3. Delete what is in the editor, paste all of `Code.gs` from this folder, and save.
4. Click Deploy > New deployment. Choose type "Web app".
   - Execute as: Me
   - Who has access: Anyone
5. Click Deploy, allow the permissions Google asks for (Sheets, and Drive for sewerage photos), and copy the web app address. It ends in `/exec`.
6. Paste that address into `config.js` as `REPORTS_URL`.

"Anyone" only lets people send a report and read anonymous totals. They cannot open the Sheet.

## Daily use

- Every report counts unless you type `no` in the `approved` column. Do that for anything fake or abusive.
- Photos go to a private Drive folder called "Lyari Open Map photos (private)" and are never shown on the map.
- The `ref` column shows where a report came from when a link carries `?ref=` (for example `report/?ref=tiktok`, `report/?ref=poster`, `report/?ref=water-video`). Use different links per channel to see what works.
- If you change `Code.gs` later, use Deploy > Manage deployments > Edit > New version, so the address stays the same.
