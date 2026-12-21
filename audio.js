// ==========================================================================
//  AUDIO  -  background music + sound effects
//
//  HOW TO ADD YOUR OWN SONG
//   1. Copy the MP3 into  assets/audio/   (for example  ako-ang-bagyo.mp3 )
//   2. Open js/config.js and look at  music.tracks  - add/rename the entry:
//        { id: "bagyo", title: "Ako ang Bagyo", file: "assets/audio/ako-ang-bagyo.mp3" }
//   3. Set  music.menu  and  music.game  to the track id you want.
//  The same song keeps playing when you go from the menu into the store.
// ==========================================================================

let bgm = null; // the <audio> element that is playing
let bgmFile = ""; // file of the current song
let musicScreen = "menu"; // "menu" or "game"
let musicMissing = ""; // file that could not be loaded

const trackById = (id) => CONFIG.music.tracks.find((t) => t.id === id);

// Which song should play on this screen? (player choice in Options wins over config.js)
function trackFor(screenName) {
  const chosen = S.opts.track[screenName];
  return trackById(chosen !== undefined ? chosen : CONFIG.music[screenName]);
}

function stopMusic() {
  if (bgm) bgm.pause();
  bgm = null;
  bgmFile = "";
}

function music(screenName) {
  musicScreen = screenName;
  const t = trackFor(screenName);
  if (!t) return stopMusic();
  if (bgm && bgmFile === t.file) {
    // same song: just keep it going
    bgm.volume = S.opts.music;
    if (bgm.paused) bgm.play().catch(() => {});
    return;
  }
  stopMusic();
  musicMissing = "";
  bgm = new Audio(t.file);
  bgmFile = t.file;
  bgm.loop = true;
  bgm.volume = S.opts.music;
  bgm.addEventListener("error", () => {
    musicMissing = t.file;
    refreshNowPlaying();
  });
  bgm.play().catch(() => {}); // phones block this until the first tap - handled below
}

// text shown in Options: "Now playing" or a help message when the MP3 is missing
function nowPlayingHTML() {
  const t = trackFor(musicScreen);
  if (!t) return "Music is off";
  if (musicMissing) return `<span class="bad">File not found: ${musicMissing}<br>Copy your MP3 there (see README).</span>`;
  return `♪ Now playing: <b>${t.title}</b>`;
}
function refreshNowPlaying() {
  const el = $("#np");
  if (el) el.innerHTML = nowPlayingHTML();
}

// Sound effect (coin, bell, tap)
function sfx(name) {
  const file = CONFIG.sfx[name];
  if (!file) return;
  const a = new Audio(file);
  a.volume = S.opts.sfx;
  a.play().catch(() => {});
}

// ----- Android / Chrome only allow sound after the first tap -----
addEventListener(
  "pointerdown",
  () => {
    if (bgm && bgm.paused && !document.hidden) bgm.play().catch(() => {});
  },
  { passive: true },
);

// ----- leaving the app (home button / switching apps): pause the music and the game -----
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (bgm) bgm.pause();
    if (typeof D !== "undefined" && D && !D.closed && $("#pz") && !paused) pause();
  } else if (bgm && !$("#pause")) {
    bgm.play().catch(() => {});
  }
});
