# Βάπτιση Αλέξανδρου — Invitation Website

Static, mobile-first single page for the baptism invitation. No backend — RSVPs are
written to a Google Sheet via a Google Apps Script Web App, and "Add to calendar"
generates an `.ics` file entirely client-side.

## Files

```
/
├── index.html
├── style.css
├── script.js
├── assets/
│   ├── bg.png
│   └── invitation.png
└── README.md
```

## 1. Set up the Google Sheet + Apps Script (one-time, manual)

1. Create a new Google Sheet, e.g. **"Baptism RSVPs"**, with header row:
   `Timestamp | First Name | Last Name | Guests`
2. In the sheet, go to **Extensions → Apps Script** and replace the contents of
   `Code.gs` with the script below:

   ```javascript
   function doPost(e) {
     var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
     sheet.appendRow([
       new Date(),
       e.parameter.firstName,
       e.parameter.lastName,
       e.parameter.guests
     ]);
     return ContentService.createTextOutput(
       JSON.stringify({ result: 'success' })
     ).setMimeType(ContentService.MimeType.JSON);
   }
   ```

3. Click **Deploy → New deployment**.
   - Select type: **Web app**.
   - **Execute as:** Me.
   - **Who has access:** Anyone.
   - Click **Deploy**, authorize the script when prompted, and copy the
     generated **Web app URL**.
4. Open [script.js](script.js) and paste that URL into the `APPS_SCRIPT_URL`
   constant near the top of the file:

   ```javascript
   const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/XXXXX/exec';
   ```

5. Any time you change the Apps Script code, go to **Deploy → Manage
   deployments → edit (pencil icon) → New version → Deploy**. Editing the
   script alone does not update the live Web App URL's behavior.

> Because the frontend posts with `mode: 'no-cors'`, the browser can't read
> the response body — the site optimistically shows the thank-you message
> once the request resolves without a network error. Check the Google Sheet
> directly to confirm rows are being added.

## 2. Push to a Git repo (needed for Netlify's Git-based deploys)

Skip this if you're using the drag-and-drop Netlify option below — it's
only needed for auto-deploy-on-push.

1. Initialize the repo locally (from the project folder):

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```

   A `.gitignore` is already included so `.DS_Store` isn't tracked.

2. Create a new **empty** repo on GitHub (no README/license/gitignore, so it
   has nothing to conflict with your initial commit):
   - Via the website: [github.com/new](https://github.com/new) → name it
     (e.g. `baptism-invitation`) → **Create repository**.
   - Or with the [GitHub CLI](https://cli.github.com/) (`gh`), from inside
     the project folder — this creates the repo *and* adds the remote in
     one step:
     ```bash
     gh repo create baptism-invitation --private --source=. --remote=origin
     ```
     If you used this option, skip straight to step 4.

3. Point your local repo at the new GitHub repo and push (replace
   `YOUR_USERNAME` and the repo name with your own):

   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/baptism-invitation.git
   git branch -M main
   git push -u origin main
   ```

4. Confirm the files show up on GitHub. Any time you change the site
   afterward:

   ```bash
   git add .
   git commit -m "Describe the change"
   git push
   ```

## 3. Deploy to Netlify

No build step needed — it's plain HTML/CSS/JS.

**Option A — drag and drop:**
Go to [app.netlify.com/drop](https://app.netlify.com/drop) and drag the
project folder in for an instant URL. Doesn't require Git at all.

**Option B — Git-based deploys (auto-deploy on push):**
Once the repo is pushed to GitHub (step 2 above), in Netlify: **Add new
site → Import an existing project**, connect the repo, and set:
- Build command: *(leave empty)*
- Publish directory: `.` (project root)

## 4. Test end-to-end before sharing the link

- [ ] Page looks correct at 375px and 430px wide, no horizontal scroll.
- [ ] Background covers the full page with no seams.
- [ ] Invitation image is crisp, uncropped.
- [ ] RSVP form appears only after tapping the RSVP button.
- [ ] Required fields are validated before submit.
- [ ] "Add to calendar" downloads a working `.ics` on desktop and phone
      (iOS and Android), with correct date/time/location.
- [ ] Submitting the RSVP form adds a row to the Google Sheet.
- [ ] Thank-you message appears after submit; a friendly error appears if
      the request fails (e.g. airplane mode).
