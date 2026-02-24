# Google OAuth 2.0 URLs Setup Guide

Since we updated your frontend to use React with Vite, your app is now split into two parts during development:
1. **Frontend (Vite):** Running on `http://localhost:3000` (or sometimes `3001` or `5173`)
2. **Backend (Express):** Running on `http://localhost:5000`

Our Vite setup uses a proxy to forward authentication requests (like `/auth/google`) to the backend. Because of this proxy, Google thinks the authentication request is coming from the **Frontend.**

Here is exactly what you need to fill into the Google Cloud Console:

## 1. Authorized JavaScript origins

This is the URL where your React application is running.

**What to add:**
- `http://localhost:3000` 
*(Note: If Vite started on port 3001 or 5173, you must add those exact URLs instead).*

---

## 2. Authorized redirect URIs

This is the URL where Google will send the user back after they log in. Since the frontend (Vite) proxies `/auth` routes to the backend, the redirect should point to the frontend's callback URL.

**What to add:**
- `http://localhost:3000/auth/google/callback`
*(Note again: match the port number to your running Vite frontend).*

---

## Troubleshooting

1. **"Redirect URI mismatch" error**:
   - Check the exact port Vite is running on in your terminal (e.g., `http://localhost:3000` or `http://localhost:3001`).
   - If Vite runs on `3001`, your Authorized JavaScript origin must be `http://localhost:3001` and your Authorized redirect URI must be `http://localhost:3001/auth/google/callback`.
2. **"Invalid client" error**:
   - Your `GOOGLE_CLIENT_ID` or `GOOGLE_CLIENT_SECRET` in `backend/.env` is incorrect or missing. Make sure you copy them exactly from the Google Cloud Console.

> **Important**: You don't need to add `http://localhost:5000` anywhere in the Google Console during development because the frontend proxy handles sending the requests to the backend for you.
