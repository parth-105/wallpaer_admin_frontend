# Wallpaper Admin Frontend

React + Vite dashboard for managing wallpapers stored in the MERN backend.

## Features
- Admin login (JWT) via `/api/auth/login`
- List view with filters for type/status
- Upload modal for images or live video wallpapers (sent to Cloudinary through the backend)
- Rank management (set/remove) to control featured ordering in the Flutter app
- Delete wallpapers (removes Cloudinary asset through backend)

## Getting Started
```bash
npm install
cp .env.example .env   # edit VITE_API_BASE_URL if needed
npm run dev
```

By default the app expects the backend running at `http://localhost:5000/api`. Adjust `VITE_API_BASE_URL` for other environments.

## Production Build
```bash
npm run build
npm run preview
```

Serve the `dist/` folder with any static host (Vercel, Netlify, Cloudflare Pages). Ensure CORS on the backend allows the deployed origin via `CLIENT_ORIGIN`/`ADMIN_PANEL_ORIGIN` env vars.

## Folder Structure
```
src/
  api/           # Axios client and API helpers
  components/    # Reusable UI pieces (upload dialog, tables, guards)
  context/       # Auth provider (token storage)
  pages/         # Login and dashboard screens
  styles.css     # Global styling
```

## Workflow
1. Sign in with an admin account created via `npm run seed:admin` in the backend.
2. Upload static (image) or live (video) wallpaper files. Optional rank determines ordering in the Flutter app.
3. Use filters to review `draft` vs `published` items and adjust ranks as needed.
4. Deleting an entry also removes the media from Cloudinary.

## Notes
- Large video uploads respect the backend's 200 MB limit.
- Rank values should be unique per section; lower numbers surface first in the Flutter client.
- When no ranked items exist, the mobile app will fall back to external API sources.
