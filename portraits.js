// ===== Customer portraits (head to waist). Drawn from the "look" settings in config.js.
// If assets/images/customers/<id>.png exists it is used instead. =====
const shade = (hex, f) => {
  const n = parseInt(hex.slice(1), 16),
    c = (k) => Math.max(0, Math.min(255, Math.round(((n >> k) & 255) * (f < 0 ? 1 + f : 1) + (f > 0 ? 255 * f : 0))));
  return `rgb(${c(16)},${c(8)},${c(0)})`;
};
const cico = (c) =>
  c.look
    ? `<img class="pimg" src="assets/images/customers/${c.id}.png" alt="" onerror="this.outerHTML=portraitSVG('${c.id}')">`
    : `<img class="px" src="assets/images/customers/${c.id}.png" alt="" onerror="this.outerHTML='<span class=emo>${c.emoji}</span>'">`;

function portraitSVG(id) {
  const c = C(id),
    L = c.look;
  if (!L) return `<span class="emo">${c.emoji}</span>`;
  const sk = L.skin, hr = L.hair, st = L.style, line = "#4a2c2a";
  const hat = L.hat || "#e9b52a";
  const p = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
  const body = p("M46 230 C46 172 66 150 100 150 C134 150 154 172 154 230Z", L.shirt);
  let behind = "", cloth = "", top = p("M46 88 C38 16 162 16 154 88 C140 62 122 58 104 48 C90 66 68 68 46 88Z", hr);
  if (st === "bun") {
    behind = `<circle cx="100" cy="28" r="20" fill="${hr}"/>`;
    cloth = [[72, 188], [128, 184], [100, 208], [66, 218], [136, 214]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#ffd1dc" stroke="none"/>`).join("");
  } else if (st === "long") {
    behind = p("M46 80 C30 140 34 178 52 188 L148 188 C166 178 170 140 154 80Z", hr);
    cloth = p("M100 160 L80 150 V172Z M100 160 L120 150 V172Z", L.accent);
  } else if (st === "hardhat") {
    cloth = p("M62 165 L86 153 V230 H56Z M138 165 L114 153 V230 H144Z", L.vest) + p("M60 196 H86 M114 196 H140", "none");
    top = p("M42 72 C42 4 158 4 158 72Z", hat) + p("M34 70 H166 V82 H34Z", hat);
  } else if (st === "balding") {
    top = p("M48 100 C36 76 44 52 62 46 C56 66 58 82 56 98Z M152 100 C164 76 156 52 138 46 C144 66 142 82 144 98Z", hr);
    cloth = p("M80 152 L100 174 L120 152", "#fff");
  } else if (st === "kid") {
    top += p("M84 36 L90 12 L104 32 L118 16 L120 40Z", hr);
    cloth = `<path d="M54 190 H146 M50 212 H150" stroke="${L.stripe}" stroke-width="9"/>`;
  } else if (st === "cap") {
    top = p("M44 70 C44 8 156 8 156 70Z", hat) + p("M38 68 Q100 54 162 68 Q150 88 100 82 Q50 88 38 68Z", hat);
    cloth = `<text x="100" y="212" text-anchor="middle" font-size="36" font-weight="700" fill="#fff" stroke="none">${L.jersey || ""}</text>`;
  }
  const eyes = [76, 124].map((x) =>
    `<ellipse cx="${x}" cy="96" rx="8" ry="11" fill="${line}" stroke="none"/><circle cx="${x + 3}" cy="91" r="3.5" fill="#fff" stroke="none"/>`).join("");
  const beard = L.beard ? p("M48 102 C52 164 148 164 152 102 C132 130 68 130 48 102Z", hr) : "";
  const stache = L.mustache ? p("M78 116 Q90 106 100 114 Q110 106 122 116 Q110 124 100 118 Q90 124 78 116Z", "#e4dfd6") : "";
  const glasses = L.glasses ? `<g fill="none"><circle cx="76" cy="96" r="17"/><circle cx="124" cy="96" r="17"/><path d="M93 94 H107"/></g>` : "";
  return `<svg class="portrait" viewBox="0 0 200 230" preserveAspectRatio="xMidYMax meet" role="img" aria-label="${c.name}" xmlns="http://www.w3.org/2000/svg">
    <g stroke="${line}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${behind}${body}${cloth}
    <circle cx="46" cy="100" r="10" fill="${sk}"/><circle cx="154" cy="100" r="10" fill="${sk}"/>
    <ellipse cx="100" cy="92" rx="54" ry="56" fill="${sk}"/>${beard}${eyes}
    <g fill="#ff7f8a" opacity=".45" stroke="none"><ellipse cx="62" cy="117" rx="10" ry="6"/><ellipse cx="138" cy="117" rx="10" ry="6"/></g>
    <path d="M88 122 Q100 ${L.kid ? 140 : 134} 112 122" fill="none"/>${stache}${top}${glasses}</g></svg>`;
}
