/* ============================================================
   SONGS — metadata and personal notes.
   - `verify: true` means the artist/title should be double-checked
     by the project owner. An empty artist shows "Artist to confirm".
   - `art` points to a LOCAL image. The files in assets/art/ are
     original placeholder covers: replace them with your own images
     (same file name, or change the path here).
   - Audio files are NOT set here. See content/audio-config.js.
   ============================================================ */
window.SAMRIDDHI_SONGS = {
  tracks: [
    /* ---------- Her 5 Favourites (each has its own note) ---------- */
    {
      id: "aayat", group: "favourites", title: "Aayat",
      artist: "Arijit Singh", verify: false,
      art: "assets/art/aayat.svg",
      note: "There's a certain grace about you that this song always reminds me of."
    },
    {
      id: "flatline", group: "favourites", title: "Flatline",
      artist: "Justin Bieber", verify: false,
      art: "assets/art/flatline.svg",
      note: "Your beautiful smile, your effortless charm, and the carefree way you carry yourself—that's what this song reminds me of."
    },
    {
      id: "lal-ishq", group: "favourites", title: "Lal Ishq",
      artist: "Arijit Singh", verify: false,
      art: "assets/art/lal-ishq.svg",
      note: "There's something about this song that makes me wonder what it feels like to experience love the way you do."
    },
    {
      id: "mere-nishaan", group: "favourites", title: "Mere Nishaan",
      artist: "Darshan Raval", verify: false,
      art: "assets/art/mere-nishaan.svg",
      note: "This song reminds me of your aesthetic and the way you find beauty in the little things."
    },
    {
      id: "double-take", group: "favourites", title: "Double Take",
      artist: "dhruv", verify: true,
      art: "assets/art/double-take.svg",
      note: "This song reminds me of your softer side, the one that only a few people get to see."
    },

    /* ---------- Your 5 Additions (ONE shared note, see content.js) ---------- */
    { id: "k", group: "additions", title: "K.", artist: "Cigarettes After Sex", art: "assets/art/k.svg" },
    { id: "dallie", group: "additions", title: "Dalli", artist: "Bhaskar ft. Encore ABJ", art: "assets/art/dallie.svg" },
    { id: "kithe-rehn-gaya", group: "additions", title: "Kithe Reh Gaya", artist: "Abhijit Vaghani & Neeti Mohan", art: "assets/art/kithe-rehn-gaya.svg" },
    { id: "sharmili", group: "additions", title: "Sharmeeli", artist: "Frappe Ash & toorjo dey", art: "assets/art/sharmili.svg" },
    { id: "dress", group: "additions", title: "Dress", artist: "Taylor Swift", art: "assets/art/dress.svg" },

    /* ---------- Hidden bonus track (locked until additions finish) ---------- */
    { id: "louise", group: "bonus", bonus: true, title: "Louise", artist: "TV Girl", art: "assets/art/louise.svg" }
  ]
};
