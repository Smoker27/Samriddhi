/* ============================================================
   AUDIO CONFIG — the ONE place to set audio sources.

   HOW IT WORKS
   - `src` = a LOCAL file (e.g. "assets/audio/golden-hour.mp3") or an
     https URL to an audio file you have the rights to use.
     If `src` is empty, the site will NOT pretend to play anything:
     the player says audio isn't set up and offers a "Listen on…" link.
   - Do NOT put copyrighted recordings here unless you have permission
     or a licence. Licensed / own / royalty-free audio only.
   - `listenService` picks which service the automatic "Listen on…"
     links search on: "spotify" | "youtube" | "apple".
   - `links` lets you override a track's listen link with an exact URL.
   ============================================================ */
window.SAMRIDDHI_AUDIO = {
  listenService: "spotify",

  /* Page 1 soundtrack */
  garden: {
    title: "golden hour",
    artist: "JVKE",
    src: "assets/songs/JVKE - golden hour (Lyrics).mp3",
    externalUrl: "",    // optional exact link; blank = automatic search link
    ambience: { src: "" } // optional licensed/own ambience loop (breeze, birds)
  },

  /* Page 2 soundtrack. Starts when "Here's your gift" opens the bouquet. */
  bouquet: {
    title: "Arz Kiya Hai",
    artist: "Anuv Jain & Lost Stories",
    src: "assets/songs/ARZ KIYA HAI _ ANUV JAIN X LOST STORIES _ COKE STUDIO BHARAT OFFICAL [LrdR33ie0-I].mp3",
    externalUrl: "",
    searchable: false   // no automatic search link for this one
  },

  /* Final Letter soundtrack. It restarts each time the Letter page opens. */
  letter: {
    title: "About You",
    artist: "The 1975",
    src: "assets/songs/The 1975 - About You (Lyrics) [wXmsqoGrAic].mp3"
  },

  /* Music Room tracks, keyed by song id from content/songs.js */
  tracks: {
    "aayat": "assets/songs/Arijit Singh - Aayat (Lyrics) #arijitsingh #aayat #aayatlyrics [4Ygz2a54i1w].mp3",
    "flatline": "assets/songs/Justin Bieber - Flatline.mp3",
    "lal-ishq": "assets/songs/Sanjay Leela Bhansali & Arijit Singh - Laal Ishq (Lyrics) [I8pJqvSnHCI].mp3",
    "mere-nishaan": "assets/songs/Darshan Raval - Mere Nishan (Lyrics) [CROUI2z_dVY].mp3",
    "double-take": "assets/songs/dhruv \u2013 _double take (Lyrics).mp3",
    "k": "assets/songs/Cigarettes After Sex - K. (Lyrics).mp3",
    "dallie": "assets/songs/Bhaskar - Dalli ft. Encore ABJ _ Official Video _ PROD. by RIJ _ DL91 [AZNwQuklrok].mp3",
    "kithe-rehn-gaya": "assets/songs/Abhijit Vaghani, Neeti Mohan - Kithe Reh Gaya (Lyrics).mp3",
    "sharmili": "assets/songs/Sharmeeli Lyrics - Frappe Ash & toorjo dey.mp3",
    "dress": "assets/songs/Taylor Swift - Dress.mp3",
    "louise": "assets/songs/TV Girl - Louise.mp3"
  },

  /* Optional exact listen links per track id (override the auto search link) */
  links: {
    // "aayat": "https://open.spotify.com/track/....",
  }
};
