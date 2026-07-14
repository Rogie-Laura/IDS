# IDS - Send to Google Drive (Vercel / Next.js)

Same concept ng dating PHP version:
- textbox
- **Send to Google Drive** button
- nagse-save bilang `.txt` file sa Google Drive

## Tech Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **googleapis** (Google Drive API)
- **Vercel** (deployment)

## Local Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Google Cloud setup
1. Pumunta sa [Google Cloud Console](https://console.cloud.google.com/)
2. Create project
3. Enable **Google Drive API**
4. Create **OAuth 2.0 Client ID** (Web application)
5. Add redirect URIs:
   - Local: `http://localhost:3000/api/auth/callback`
   - Production: `https://your-app.vercel.app/api/auth/callback`

### 3. Environment variables
Copy `.env.example` to `.env.local` at punan:

```env
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/callback
```

### 4. Run locally
```bash
npm run dev
```

Open: `http://localhost:3000`

## Deploy to Vercel

### Option A: Vercel Dashboard
1. Push project to GitHub
2. Import sa [vercel.com](https://vercel.com)
3. Add env vars:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `GOOGLE_REDIRECT_URI` = `https://your-app.vercel.app/api/auth/callback`
4. Deploy

### Option B: Vercel CLI
```bash
npm i -g vercel
vercel
vercel env add GOOGLE_CLIENT_ID
vercel env add GOOGLE_CLIENT_SECRET
vercel env add GOOGLE_REDIRECT_URI
vercel --prod
```

## Flow
1. Click **Connect to Google Drive**
2. Mag-login at mag-approve
3. Type text → **Send to Google Drive**
4. File saved sa Drive mo bilang `.txt`

## Project Structure

```
app/
  page.tsx                 # Main UI
  api/
    auth/google/route.ts   # Start OAuth
    auth/callback/route.ts # OAuth callback
    upload/route.ts        # Upload to Drive
components/
  UploadForm.tsx           # Client form
lib/
  google.ts                # Google API helpers
```

## Old PHP version
Nandito pa rin ang dating PHP files (`index.php`, `oauth_callback.php`) kung kailangan mo pa sa XAMPP, pero ang main version na ngayon ay Next.js + Vercel.
