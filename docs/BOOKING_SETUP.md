# ARSH.DEV Booking System — Setup Guide

> **For non-developers:** Follow this guide step by step. Everything is in simple English.
> You only need to do 4 things in Google. I've done everything else already.

---

## What Was Built

| Part | What it does |
|------|-------------|
| `backend/Code.gs` | Google Apps Script — receives bookings, saves to Sheet, sends emails |
| `src/components/BookingForm.jsx` | React form used inside all 5 service rooms + the navbar modal |
| `.env` | Stores your Apps Script URL (never committed to Git) |

**Flow:** Visitor fills form → Frontend sends data to Apps Script → Apps Script saves row in Google Sheet → You get a notification email with Reply + WhatsApp buttons → Client gets an auto-reply with their booking ID.

---

## Step-by-Step Google Setup

### Step 1 — Create a Google Sheet

1. Open [sheets.google.com](https://sheets.google.com) and log in with **arshdevstudio@gmail.com**
2. Click the big **+** (Blank spreadsheet)
3. Name it: `ARSH.DEV Bookings`
4. Look at the URL in your browser. It will look like:
   ```
   https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms/edit
   ```
   The long random part between `/d/` and `/edit` is your **Sheet ID**.
   In the example above: `1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms`
5. **Copy and save that ID** — you'll need it in Step 2.

---

### Step 2 — Paste the Code

1. In your Google Sheet, click the top menu: **Extensions → Apps Script**
2. A new tab opens (the Apps Script editor).
3. Delete everything in the editor (Ctrl+A, then Delete).
4. Open the file `backend/Code.gs` from your project folder.
   - You can find it at: `Agency Site/backend/Code.gs`
   - Open it with Notepad or VS Code
5. Copy the **entire file** (Ctrl+A, Ctrl+C)
6. Paste it into the Apps Script editor (Ctrl+V)
7. Find this line near the top (line 7):
   ```javascript
   const SHEET_ID = '';
   ```
   Replace the empty quotes with your Sheet ID from Step 1:
   ```javascript
   const SHEET_ID = '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms';
   ```
8. Click the **💾 Save** button (or Ctrl+S)

---

### Step 3 — Run setupSheet()

1. In the Apps Script editor, click the dropdown that says **"Select function"**
2. Choose **`setupSheet`**
3. Click **▶ Run**
4. A popup appears: **"Authorization required"** — click **Review permissions**
5. Choose your Google account (arshdevstudio@gmail.com)
6. You'll see **"Google hasn't verified this app"** — this is normal for personal scripts.
   Click **Advanced → Go to ARSH.DEV Booking (unsafe)**
7. Click **Allow**
8. Go back to the editor and click **▶ Run** again
9. At the bottom, you should see: `✅ Sheet set up successfully!`

Your Google Sheet now has a formatted header row with columns, frozen row, and Status dropdown.

---

### Step 4 — Run testBooking() (Verify Everything Works)

1. In the same editor, change the function selector to **`testBooking`**
2. Click **▶ Run**
3. Check your email (arshdevstudio@gmail.com) — you should receive a test notification email
4. Check your Google Sheet — a test row should have appeared

If both appear, the backend is working perfectly! ✅

---

### Step 5 — Deploy as Web App

1. In the Apps Script editor, click **Deploy → New deployment**
2. Click the gear icon ⚙️ next to "Select type" → choose **Web app**
3. Fill in the settings:
   - **Description:** `ARSH.DEV Booking API v1`
   - **Execute as:** `Me (arshdevstudio@gmail.com)`
   - **Who has access:** `Anyone` ← **Important! Must be "Anyone"**
4. Click **Deploy**
5. If asked to authorize again, repeat the same steps as Step 3
6. After deployment, you'll see a **Web app URL** that looks like:
   ```
   https://script.google.com/macros/s/AKfycbzXXXXXXXXXX/exec
   ```
7. **Copy this URL** — it's your booking endpoint

---

### Step 6 — Add URL to Your Website

1. Open the file `.env` in your Agency Site folder (use Notepad)
2. Find this line:
   ```
   VITE_BOOKING_ENDPOINT=https://script.google.com/macros/s/REPLACE_WITH_YOUR_DEPLOYMENT_ID/exec
   ```
3. Replace the placeholder with your actual Web app URL:
   ```
   VITE_BOOKING_ENDPOINT=https://script.google.com/macros/s/AKfycbzXXXXXXXXXX/exec
   ```
4. Save the file

Then tell me "done" and I'll restart the dev server and test a live booking.

---

## How to Redeploy After Editing Code.gs

> Every time you change `Code.gs`, you must create a **new deployment version**.
> The same URL will continue to work.

1. Apps Script editor → **Deploy → Manage deployments**
2. Click the pencil ✏️ edit icon on your existing deployment
3. Under **Version**, select **"New version"**
4. Click **Deploy**

That's it — your URL stays the same, but the new code is active.

---

## Gmail Sending Limits

Google's free Gmail accounts can send about **100 emails per day** via Apps Script.

| Situation | Limit |
|-----------|-------|
| Free Gmail (gmail.com) | ~100 emails/day |
| Google Workspace (paid) | ~1,500 emails/day |

Each booking sends **2 emails** (one to you, one to the client).
So on a free account, you can handle about **50 bookings per day** before hitting the limit.

**If you hit the limit:** Emails will fail silently, but bookings are still saved to the Sheet first (it saves to Sheet before sending email). You'll see the error in Apps Script → Executions log.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Form shows "Booking endpoint not configured" | Check your `.env` file — make sure the URL is correct and doesn't say `REPLACE_WITH` |
| No email received | Check spam folder. Also check Apps Script → Executions for error logs |
| Test row not appearing in Sheet | Make sure `SHEET_ID` in Code.gs is correct. The Sheet must be owned by the same Google account |
| "Script function not found" error | Make sure you saved the file in Apps Script editor before running |
| Form submits but nothing happens | Open browser DevTools (F12) → Network tab → check for failed request to `script.google.com` |
| Booking saved but email failed | This is handled gracefully — booking is never lost. Check Apps Script logs for the email error |

---

## File Map

```
Agency Site/
├── backend/
│   └── Code.gs              ← Google Apps Script backend
├── src/
│   └── components/
│       ├── BookingForm.jsx  ← The booking form (used everywhere)
│       ├── Room.jsx         ← Service rooms (uses BookingForm)
│       └── EnquiryModal.jsx ← Navbar modal (uses BookingForm)
├── .env                     ← Your VITE_BOOKING_ENDPOINT (private)
├── .env.example             ← Template (safe to commit to Git)
└── docs/
    └── BOOKING_SETUP.md     ← This file
```

---

## Support

If something isn't working, open the **Apps Script Executions log**:
- Apps Script editor → Left sidebar → **Executions** (clock icon)
- Each run shows success or error with a full error message

For serious issues, the booking data is always safe in the Sheet, even if emails fail.
