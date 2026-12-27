MR DIGITAL PHOTO FRAME WORLD — NETLIFY FULL-STACK PACKAGE

This package uses Netlify Functions + Netlify Blobs (no Supabase/Firebase account).
It includes shared online products, gallery, customer enquiries/orders, and reviews.

IMPORTANT DEPLOYMENT CHANGE
The earlier Drag & Drop static deployment is not enough for server-side Functions.
Deploy this package using a Git-connected Netlify site (recommended) or Netlify CLI.
Do NOT just drag-drop the ZIP or folder if you want the shared database/functions.

EASIEST PATH
1. Create a GitHub repository and upload all files/folders in this ZIP to its root.
2. In Netlify, open your existing site "silly-frangollo-d1acb3" (or the site you want).
3. Go to Project configuration > Build & deploy > Continuous deployment > Link repository.
4. Connect the GitHub repository.
5. Build command: npm install
   Publish directory: .
   Functions directory: netlify/functions
   (netlify.toml already defines these.)
6. In Netlify Project configuration > Environment variables, add:
   ADMIN_PASSWORD = choose a strong unique admin password
   ADMIN_TOKEN_SECRET = choose a different long random secret (32+ characters)
7. Redeploy the site after setting environment variables.

ADMIN
Open the website > footer > Admin Login. Use ADMIN_PASSWORD.
The admin session lasts up to 12 hours in that browser session.
Products and gallery images are stored in Netlify Blobs; orders and reviews in the same site-wide store.
Images are limited to 1.2 MB each in this first version.

NETLIFY PLAN
Netlify Blobs and Functions usage/limits depend on your Netlify plan. Check your account's current plan and usage before relying on production volume.

SECURITY
Do not place ADMIN_PASSWORD or ADMIN_TOKEN_SECRET in HTML/JavaScript or public repository files. Set them only in Netlify Environment Variables. Never send these secrets in chat.
