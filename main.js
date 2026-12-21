// ==========================================================================
//  MAIN  -  starts the game
// ==========================================================================

// "Please rotate your phone" message (shown by css only while playing in portrait on a phone)
const rotate = document.createElement("div");
rotate.id = "rotate";
rotate.innerHTML = "<div>📱↻<br>Please rotate your phone<br>to <b>landscape</b></div>";
document.body.append(rotate);

// pause the day if the phone is turned to portrait while playing
matchMedia("(orientation: portrait) and (max-width: 700px)").addEventListener("change", (e) => {
  if (e.matches && D && !D.closed && $("#pz") && !paused) pause();
});

show("menu");

// holding / long-pressing does nothing (text boxes still work)
document.addEventListener("contextmenu", (e) => {
  if (!e.target.closest("input[type=text], textarea")) e.preventDefault();
});
