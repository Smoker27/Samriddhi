# Audio setup

**Out of the box, no audio is configured.** The site never fakes playback: with no source, the player says so, hides the progress bar, keeps the vinyl still, and offers a "Listen on Spotify" link instead.

All audio is set in **one file: `content/audio-config.js`**.

## How to enable a track

1. Put a file you have the **right to use** in `assets/audio/` (create the folder), e.g. `assets/audio/golden-hour.mp3`.
2. Set its path in `audio-config.js`:
   ```js
   garden: { title: "golden hour", artist: "JVKE", src: "assets/audio/golden-hour.mp3", ... }
   tracks: { "aayat": "assets/audio/aayat.mp3", ... }
   ```
3. Reload. That track now plays for real: progress, seek, vinyl spin and the mute button all follow actual playback.

Audio only starts after a tap/click (browser autoplay rules). Mute is remembered for the session.

> Do **not** bundle commercial recordings (JVKE, Taylor Swift, etc.) unless you hold a licence or permission. Don't rip or scrape streaming services. Use your own recordings, royalty-free/licensed music, or the listen links.

## What's currently a placeholder

| Where | Config key | Status |
|---|---|---|
| Lily Garden — "golden hour" by JVKE | `garden.src` | empty → shows "Listen on Spotify" search link |
| Garden ambience (breeze/birds) | `garden.ambience.src` | empty → no ambience control shown |
| Bouquet instrumental | `bouquet.src` | empty → bouquet dock is hidden (no tune, nothing faked) |
| Aayat, Flatline, Lal Ishq, Mere Nishaan, Double Take | `tracks[...]` | empty → listen links |
| K., Dallie, Kithe Rehn Gaya, Sharmili, Dress | `tracks[...]` | empty → listen links |
| Louise (hidden bonus) | `tracks.louise` | empty → "Continue to secret message" button |

## Listen links

Without a `src`, links are automatic **search** links on the service in `listenService` (`"spotify"`, `"youtube"` or `"apple"`). For an exact link, add it to `links`:

```js
links: { "aayat": "https://open.spotify.com/track/..." }
```

## Behaviour with and without audio

- **Additions + "Play in order":** with audio, each song auto-advances when it ends. Without audio, the player shows "I've listened — next song" so the flow still works (an honour-system step). Finishing the five unlocks Louise.
- **Louise:** with audio, pressing Play starts the track and the secret popup follows. Without audio, use "Continue to secret message". Merely opening the Music Room never triggers it.
