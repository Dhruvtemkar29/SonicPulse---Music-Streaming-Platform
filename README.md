# SonicPulse — Full-Stack Music Streaming App (MERN)

A modern, dark-themed music streaming web application inspired by Spotify, built with **MongoDB, Express.js, React.js (Vite + Tailwind CSS), and Node.js**.

## Key Features
1. **Smart Music Discovery (`/discover`)**: Filter tracks by **Mood** (Happy, Sad, Relaxed, Energetic), **Activity** (Studying, Gym, Travelling, Working), and **Genre** (Pop, Rock, Lo-fi, Classical, Hip-Hop), refresh recommendations, save preferences, and save tracks to your Library.
2. **Enhanced Playlist Management (`/playlists`)**: Create, rename, and delete playlists; add/remove songs with duplicate-song prevention; search, sort, and filter by category.
3. **Listening Activity Dashboard (`/stats`)**: View total listening time, total plays, top tracks, top artists, favourite genres, and weekly listening activity charts (powered by Recharts).
4. **Functional Music Player**: Play/pause, next/previous, seekable progress bar, duration, volume control, and clear playback error handling.
5. **Scene Sessions (`/sessions`)**: Start a timed, mood-and-activity mix for focus, driving, exercise, or a slower morning. The session timer continues while navigating the app.
6. **Taste Atlas (`/atlas`)**: Explore a mood-by-genre map and returning artists built from your listening history.
7. **Listening Rooms (`/rooms`)**: Create or join a room by code, add tracks to a shared queue, vote, and synchronize playback through periodic API polling.
8. **Recommendation Feedback (`/discover`)**: See why a track was recommended; like tracks to rank similar artists, genres, and moods higher, or dislike them to remove them from future mixes.
9. **Listening Moments (`/moments`)**: Save personal notes and moods alongside tracks, then revisit or remove them later.

## How to Run

### 1. Start MongoDB
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017` (or update `MONGODB_URI` in `backend/.env`).

### 2. Start the Backend
```bash
cd backend
npm install
npm run dev
```
The backend will auto-seed sample songs, playlists, preferences, and 7 days of listening history on first run at `http://localhost:5000`.

### 3. Start the Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Deploy on Render

The repository includes a Render Blueprint in `render.yaml`. Create a MongoDB Atlas database, then in Render choose **New + → Blueprint** and connect this repository. When prompted, provide the Atlas connection string for `MONGODB_URI`; Render generates `JWT_SECRET` automatically. Keep the Atlas URI in Render's environment settings and never commit it. The Blueprint builds the Vite frontend and serves it from the Express service, so the deployed app and API share one URL.
