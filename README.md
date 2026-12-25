# LYRICA — Feel Every Word.

An immersive music and lyrics experience built with React, Vite, TypeScript, Tailwind CSS, Framer Motion and Lucide React.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Test

```bash
npm test          # run the test suite once
npm run test:watch
npm run lint
npm run build
```

The suite uses Vitest. It covers the playlist URL parser, duration formatting, the Spotify and lyrics service boundaries, both serverless functions, the lyrics provider and demo data, player shortcuts, the lyrics hook, the lyrics stage, the playlist form and the player controls.

## Deploy to Vercel

Import this repository in Vercel. The Vite preset works as is (`npm run build`, output `dist`). `vercel.json` adds the SPA rewrite so deep links such as `/playlist/:id` and `/player/:id` load the app, while `/api/*` functions are left alone. Add `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` in Project Settings → Environment Variables if you want playlist metadata.

## Spotify metadata (optional)

The playlist page reads public playlist metadata through the serverless function `api/spotify/playlist.ts`. It uses the official Spotify Web API with the Client Credentials flow (no user login). Set these server-side environment variables:

- `SPOTIFY_CLIENT_ID`
- `SPOTIFY_CLIENT_SECRET`
- `SPOTIFY_MARKET` (optional, for example `US`; used when reading playlist tracks)

Use Vercel → Project Settings → Environment Variables in production, or a local `.env` file. Never prefix them with `VITE_`. Without credentials, or when Spotify does not answer, the playlist page falls back to the official Spotify Embed, which still shows and plays the playlist.

Spotify's February 2026 Web API rules limit playlist contents for personal-tier apps: `GET /playlists/{id}` may return playlist metadata (name, owner, artwork, description) without the track list. LYRICA shows that metadata when it is shared, states clearly when the track list was not shared, and keeps the Spotify Embed for playback. Spotify-owned editorial playlists also omit the track list.

## Lyrics

- The provider abstraction is in `src/services/lyrics/lyricsProvider.ts` with `searchLyrics()`, `getLyrics()` and `getLicensedLyricsMetadata()`.
- `src/services/lyrics/demoLyricsProvider.ts` holds original demo lines written for LYRICA. They are marked as demo text, not synced, and never presented as the lyrics of a Spotify track.
- `api/lyrics/lookup.ts` is the production boundary for licensed lyrics. No licensed provider is connected in this build, so the player shows "Lyrics are not currently available for this track." A "Show original demo lyrics" button previews the demo lines.
- Lyrics are never marked as synced without verified timing from a licensed provider.

## Immersive player

Route: `/player/:playlistId` (optional `?track=`).

- Display modes: MINIMAL (black), CINEMATIC (blurred artwork and dark overlay), AMBIENT (slow drifting light). The chosen mode is saved in local storage.
- Keyboard shortcuts: `F` toggles fullscreen, `Esc` exits fullscreen or returns to the playlist, `←` / `→` change track when Spotify shares the track list. Space is not captured because playback stays inside the Spotify Embed. Shortcuts are ignored while typing in inputs.
- Previous and next appear only when the track list is available.

## Status

- Design system, typography and landing page are in place.
- Playlist page: final URL parser, editorial playlist view, Spotify Embed player, error states.
- Immersive player: three display modes, lyrics stage, provider abstraction, demo lyrics, keyboard shortcuts, responsive layout.

## Notes

- Playback uses the official Spotify Embed. LYRICA does not download audio and cannot control the Spotify player beyond what the embed allows (no external play/pause, seeking or next/previous).
- Spotify returns 404 for private playlists too, so "not found" can also mean "private".
- No fake progress bar or timestamps are shown: the Embed does not expose playback time.
