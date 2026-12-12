# XENON HOSTING VPS — ULTRA PRO 24/7 EDITION

Full Flash RGB Lighting • Matrix Rain Animation • Background Music (`bg.mp3`) • Android-Proof Universal Upload (`.txt`, `.json`, `.env`, `.py`, `.zip`) • Dedicated Project ZIP Auto-Deploy & Auto-Main Catching • Full Admin Access to All User Hosted Files • Render & Railway 24/7 Keep-Alive.

**Zero `.env` file needed** — all core secrets live directly in `app.py` & `config.json`.

## Quick Routes & Default Admin Login
- **Storefront:** `/`
- **BDT Pricing:** `/pricing`
- **Redeem Code:** `/redeem`
- **Customer Login:** `/login`
- **Admin Login:** `/admin_login`
  - **Default Admin Password:** `XENON_ANIS_9190` (can be changed anytime inside Admin → Themes & Settings)

## How to Set Your Background Music (`bg.mp3`)
1. Replace `static/bg.mp3` with ANY MP3 song you want (or place `bg.mp3` directly in the root project folder).
2. Click the floating **MUSIC ON / OFF** RGB button in the bottom-left corner of any page!
3. Until you replace `bg.mp3`, a built-in futuristic synth ambient loop plays automatically when Music is switched ON.

## Key Upgrades Included
1. **100% Fixed `.txt`, `.json`, `.env` & Universal File Upload Glitch:**
   - Custom `safe_upload_filename()` preserves all extensions & dotfiles (`.txt`, `.json`, `.env`, `.db`, `.session`, `.py`, `.js`, `.zip`, etc.) and handles Android `primary:Download/...` paths cleanly.
   - Frontend reads files into memory Blobs before sending + automatic Base64 JSON fallback (`/upload_b64` & `/admin/upload_b64`) for Android Chrome / Custom Tabs.
   - `Cache-Control: no-store` ensures file lists refresh instantaneously.
2. **Dedicated Project ZIP Auto-Deploy Button (Admin + Customer):**
   - Separate glowing RGB **Upload ZIP File** button inside Deploy Server modal (alongside normal multi-file upload).
   - Auto-extracts ZIP, flattens wrapper folders, auto-catches `main.py` / `bot.py` / `app.py` / `index.js` / `start.sh`, and auto-installs `requirements.txt`.
3. **Full Admin Control Over User Hosted Files:**
   - Access any customer's hosted servers directly from **Customers** tab or **All Servers & Files** tab: browse, edit, create, rename, upload, download single file, or download full server `.zip` backup in 1 click.
4. **24/7 Render & Railway Ready:**
   - Self-ping Keep-Alive every 4 minutes (`RENDER_EXTERNAL_URL` / `RAILWAY_PUBLIC_DOMAIN`), 15s Auto-Restart Watchdog, and full `render.yaml`, `Procfile`, `railway.json`, `nixpacks.toml`.
