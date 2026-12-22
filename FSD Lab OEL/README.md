# Readlyt: Content Publishing and Subscription Platform
React (Vite), Node/Express, MySQL.

## Run
1. Start Apache and MySQL in XAMPP. In phpMyAdmin, Import `database/readlyt.sql` (import once).
2. Terminal 1: `cd server`, `npm install`, `npm start`
3. Terminal 2: `cd client`, `npm install`, `npm run dev`
4. Open http://localhost:5173

Admin login: `admin@readlyt.com` / `admin123` (set in `server/.env`, created on first start).
Readers register from the site. Database credentials are in `server/.env`.

## Demo video order
Register a reader, open a Premium story (preview), subscribe, read it fully, cancel.
Log in as admin, create a draft with Markdown, publish, edit, unpublish, delete.
Show search and category browsing.
