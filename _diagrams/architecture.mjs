// The architecture diagrams, drawn by hand rather than by Graphviz, so that
// every line is straight and meets the next at a right angle, with its corner
// rounded. render.mjs puts each one out like the diagrams it draws from .dot
// files: inline svg in _includes/diagrams/, and a picture of it for the post.
//
// - architecture, for the post "Architecture overview": Solid Blocks, with
//   each of Viboko's repositories linking to its section in the post
// - two-apps, for the post "Haiku Pad v0.1.0": the same with Haiku Pad added,
//   each repository linking to GitHub
//
// The apps' lines meet a bar, with an arrow from it to each of the three
// packages they use, and the browser client's lines do the same over
// Inrupt's two. The browser client is in a row with the two other packages
// it uses, pointing out to each, so it's plain there's no circle.
//
// Viboko's own repositories are beige, and other people's code slate. Each
// package links to its page on npm. Colours are the site's custom
// properties, set by a style sheet inside the svg, so it follows the light or
// dark scheme like the rest of the page. A link's box deepens a little when
// hovered or focused, as in the diagrams render.mjs draws.
import { readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const imageDir = "/assets/images";

const C = {
  surface: "var(--color-surface)",
  accent: "var(--color-accent)",
  text: "var(--color-text)",
  muted: "var(--color-text-muted)",
  line: "var(--color-link)",
  bandBg: "var(--color-band-bg)",
  border: "var(--color-border)",
  extBg: "var(--diagram-external-bg)",
  extBorder: "var(--diagram-external-border)",
  extAccent: "var(--diagram-external-accent)",
};

const FONT = "Helvetica, Arial, sans-serif";
const R = 10; // A line's corner radius
const PKG_H = 32; // A package's height

// The images each diagram uses, by file name in assets/images, for render.mjs
// to build into the picture.
export const images = ["haiku-pad-icon.svg", "solid-blocks-icon.svg", "solid-accord-icon.svg"];

// Inrupt's logo is put inline, not as an image, so it takes the text's colour
// from the page's scheme, where an image would follow the system's.
const inruptSvg = await readFile(path.join(root, imageDir.slice(1), "inrupt-logo.svg"), "utf8");
const inrupt = {
  viewBox: inruptSvg.match(/viewBox="([^"]+)"/)[1],
  d: inruptSvg.match(/<path d="([^"]+)"/)[1],
};

// A path through points joined by straight lines at right angles, with each
// corner rounded.
function orth(points) {
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1];
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    const into = [Math.sign(x - px), Math.sign(y - py)];
    const out = [Math.sign(nx - x), Math.sign(ny - y)];
    d += ` L ${x - into[0] * R} ${y - into[1] * R} Q ${x} ${y} ${x + out[0] * R} ${y + out[1] * R}`;
  }
  const [lx, ly] = points.at(-1);
  return `${d} L ${lx} ${ly}`;
}

// An arrowhead with its tip at the end of the segment from `from` to `tip`.
// It's a shape of its own, not an svg marker, so it always takes the lines'
// colour.
function arrowhead(from, tip) {
  const [dx, dy] = [Math.sign(tip[0] - from[0]), Math.sign(tip[1] - from[1])];
  const [length, half] = [7, 3.5];
  const [bx, by] = [tip[0] - dx * length, tip[1] - dy * length];
  return `<path class="arrowhead" d="M ${tip[0]} ${tip[1]} L ${bx - dy * half} ${by + dx * half} L ${bx + dy * half} ${by - dx * half} z"/>`;
}

// A line with an arrowhead at its end, its start, or neither. The line stops
// where an arrowhead starts, so its end doesn't show past the tip.
function line(points, { start = false, end = true, dotted = false } = {}) {
  const p = points.map((point) => [...point]);
  const shorten = (a, b) => {
    a[0] -= Math.sign(a[0] - b[0]) * 6;
    a[1] -= Math.sign(a[1] - b[1]) * 6;
  };
  if (end) shorten(p.at(-1), p.at(-2));
  if (start) shorten(p[0], p[1]);
  return (
    `<path class="line" d="${orth(p)}"${dotted ? ' stroke-dasharray="1.5 4" stroke-linecap="round"' : ""}/>` +
    (end ? arrowhead(points.at(-2), points.at(-1)) : "") +
    (start ? arrowhead(points[1], points[0]) : "")
  );
}

const text = (x, y, s, { anchor = "middle", size = 13, muted = false } = {}) =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}"${muted ? ' class="muted"' : ""}>${s}</text>`;

// A link: out of the site in a new tab, like the site's other links out, and
// within the page in the same one.
const link = (href, body, cls = "") =>
  `<a${cls ? ` class="${cls}"` : ""} href="${href}"${href.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${body}</a>`;

// A package or other node: a rounded box with its name, centred on cx.
function pkg({ cx, y, w, label, href, external = false }) {
  const lines = label.split("\n");
  const h = PKG_H + (lines.length - 1) * 16;
  const body =
    `<rect x="${cx - w / 2}" y="${y}" width="${w}" height="${h}" rx="6" class="pkg${external ? " ext" : ""}"/>` +
    lines.map((l, i) => text(cx, y + 20.5 + i * 16, l)).join("");
  return href ? link(href, body) : body;
}

// A repository's group: a rounded band with its name at the top left, and
// anything else that belongs in its link, such as an icon.
function group({ x, y, w, h, label = "", href, external = false, extra = "", cls = "" }) {
  const box = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" class="grp${external ? " ext" : ""}${cls ? ` ${cls}` : ""}"/>`;
  const body = box + (label ? text(x + 14, y + 22, label, { anchor: "start" }) : "") + extra;
  return href ? link(href, body) : body;
}

// The style sheet: colours, and the hover and focus states. In Solid
// Accord's box only the name and icon are a link, since the packages are
// links of their own, but hovering them highlights the whole box.
function css(id) {
  const s = `#${id}`;
  const deepen = (colour) => `color-mix(in srgb, ${colour} 90%, ${C.text})`;
  const on = ":is(:hover, :focus-visible)";
  return `<style>
${s} text { font-family: ${FONT}; fill: ${C.text}; }
${s} text.muted { fill: ${C.muted}; }
${s} .pkg { fill: ${C.surface}; stroke: ${C.accent}; }
${s} .pkg.ext { fill: ${C.extBg}; stroke: ${C.extAccent}; }
${s} .grp { fill: ${C.bandBg}; stroke: ${C.border}; }
${s} .grp.ext { fill: ${C.extBg}; stroke: ${C.extBorder}; }
${s} .line { fill: none; stroke: ${C.line}; stroke-width: 1.5; }
${s} .arrowhead { fill: ${C.line}; }
${s} .logo { fill: ${C.text}; }
${s} rect { transition: fill 0.15s; }
${s} a${on} > .pkg { fill: ${deepen(C.surface)}; }
${s} a${on} > .pkg.ext { fill: ${deepen(C.extBg)}; }
${s} a${on} > .grp { fill: ${deepen(C.bandBg)}; }
${s}:has(.accord-link${on}) .accord-box { fill: ${deepen(C.bandBg)}; }
${s} .passthrough { pointer-events: none; }
${s} .hit { fill: transparent; pointer-events: all; }
</style>`;
}

const npm = (name) => `https://www.npmjs.com/package/${name}`;
const gh = (name) => `https://github.com/${name}`;

// Draws one diagram, with or without Haiku Pad. `links` gives where each of
// Viboko's repositories links to, by name.
function draw({ name, haiku, links }) {
  const id = `diagram-${name}`;
  const W = 985;
  const H = 560;
  const mid = 415; // The middle of Solid Accord's packages: the browser client
  const out = [];

  // An app's box: its repository's name above its icon, centred on cx.
  const APP_W = 150;
  const APP_Y = 20;
  const APP_H = 100;
  const app = ({ cx, repo, icon }) =>
    group({
      x: cx - APP_W / 2,
      y: APP_Y,
      w: APP_W,
      h: APP_H,
      href: links[repo],
      extra: text(cx, APP_Y + 22, repo) + `<image href="${imageDir}/${icon}" x="${cx - 28}" y="${APP_Y + 34}" width="56" height="56"/>`,
    });
  const apps = haiku
    ? [
        { cx: mid - 85, repo: "viboko/haiku-pad", icon: "haiku-pad-icon.svg" },
        { cx: mid + 85, repo: "viboko/solid-blocks", icon: "solid-blocks-icon.svg" },
      ]
    : [{ cx: mid, repo: "viboko/solid-blocks", icon: "solid-blocks-icon.svg" }];
  const blocks = apps.at(-1);

  // Solid Accord: the browser client with the vocabulary and core either
  // side of it, and the save button above, on the left. An invisible box
  // around the name and icon makes the gap between them part of the link.
  const AC = { x: 20, y: 160, w: 750, h: 235 };
  const BUS = 215; // The bar the apps' lines meet
  const ROW_A = 270;
  const ROW_B = 340;
  const GAP = 44; // Between the boxes in the browser client's row
  const vocab = { cx: AC.x + 16 + 115, w: 230 };
  const browser = { cx: mid, w: 210 };
  const core = { cx: mid + 105 + GAP + 95, w: 190 };
  const save = { cx: mid - (core.cx - mid), w: 190 };
  out.push(
    group({ ...AC, cls: "accord-box" }),
    link(
      links["viboko/solid-accord"],
      `<rect class="hit" x="${AC.x + 8}" y="${AC.y + 6}" width="138" height="88"/>` +
        text(AC.x + 14, AC.y + 22, "viboko/solid-accord", { anchor: "start" }) +
        `<image href="${imageDir}/solid-accord-icon.svg" x="${AC.x + 14}" y="${AC.y + 32}" width="56" height="56"/>`,
      "accord-link",
    ),
    pkg({ ...save, y: ROW_A, label: "@viboko/solid-save-button", href: npm("@viboko/solid-save-button") }),
    pkg({ ...vocab, y: ROW_B, label: "@viboko/solid-accord-vocabulary", href: npm("@viboko/solid-accord-vocabulary") }),
    pkg({ ...browser, y: ROW_B, label: "@viboko/solid-accord-browser", href: npm("@viboko/solid-accord-browser") }),
    pkg({ ...core, y: ROW_B, label: "@viboko/solid-accord-core", href: npm("@viboko/solid-accord-core") }),
  );

  // Inrupt's packages, below Solid Accord's, named by its logo.
  const IN = { x: 20, y: 430, w: AC.w, h: 110 };
  const INRUPT_BUS = 412;
  const ROW_C = IN.y + 62;
  const client = { cx: mid - 120, w: 146 };
  const authn = { cx: mid + 125, w: 236 };
  out.push(
    group({ ...IN, external: true }),
    `<svg x="${IN.x + 16}" y="${IN.y + 14}" width="110" height="32" viewBox="${inrupt.viewBox}" role="img" aria-label="Inrupt"><path class="logo" d="${inrupt.d}"/></svg>`,
    pkg({ ...client, y: ROW_C, label: "@inrupt/solid-client", href: npm("@inrupt/solid-client"), external: true }),
    pkg({ ...authn, y: ROW_C, label: "@inrupt/solid-client-authn-browser", href: npm("@inrupt/solid-client-authn-browser"), external: true }),
  );

  // The fork, level with the apps so that Solid Blocks' line reaches
  // scratch-gui straight across, without crossing the fork's name, and
  // Scratch's own repository below it, beside Inrupt's. scratch-gui isn't a
  // link of its own: clicks on it go to the fork's box.
  const FORK = { x: AC.x + AC.w + 35, y: APP_Y, w: 160, h: APP_H };
  const gui = { cx: FORK.x + FORK.w / 2, w: 110 };
  const GUI_Y = APP_Y + 62 - PKG_H / 2;
  const UP_Y = ROW_C - 8;
  out.push(
    group({ ...FORK, label: "viboko/scratch-editor", href: links["viboko/scratch-editor"] }),
    `<g class="passthrough">${pkg({ ...gui, y: GUI_Y, label: "scratch-gui" })}</g>`,
    pkg({
      cx: gui.cx,
      y: UP_Y,
      w: 150,
      label: "scratchfoundation/\nscratch-editor",
      href: gh("scratchfoundation/scratch-editor"),
      external: true,
    }),
  );

  out.push(...apps.map(app));

  // The lines, drawn last so they sit over the groups' edges. Each app down
  // to the bar, and the bar out to the three packages. With one app, its
  // line runs straight on through the bar to the browser client.
  const bottom = APP_Y + APP_H;
  for (const { cx } of apps) if (cx !== mid) out.push(line([[cx, bottom], [cx, BUS]], { end: false }));
  out.push(
    line([[save.cx, ROW_A], [save.cx, BUS], [core.cx, BUS], [core.cx, ROW_B]], { start: true }),
    line([[mid, haiku ? BUS : bottom], [mid, ROW_B]]),
  );
  // The browser client across to the vocabulary and core, and down to a bar
  // over Inrupt's packages.
  const rowB = ROW_B + PKG_H / 2;
  out.push(
    line([[browser.cx - browser.w / 2, rowB], [vocab.cx + vocab.w / 2, rowB]]),
    line([[browser.cx + browser.w / 2, rowB], [core.cx - core.w / 2, rowB]]),
    line([[mid, ROW_B + PKG_H], [mid, INRUPT_BUS]], { end: false }),
    line([[client.cx, ROW_C], [client.cx, INRUPT_BUS], [authn.cx, INRUPT_BUS], [authn.cx, ROW_C]], { start: true }),
  );
  // Solid Blocks across to the fork, and the fork's box, not scratch-gui,
  // down to Scratch's, since it's the repository that's forked.
  out.push(
    line([[blocks.cx + APP_W / 2, APP_Y + 62], [gui.cx - gui.w / 2, APP_Y + 62]]),
    line([[gui.cx, FORK.y + FORK.h], [gui.cx, UP_Y]], { dotted: true }),
    text(gui.cx + 10, (FORK.y + FORK.h + UP_Y) / 2 + 4, "forked from", { anchor: "start", size: 12, muted: true }),
  );

  // The same opening as render.mjs gives the diagrams it draws, which it
  // looks for to draw the picture.
  return `<svg id="${id}" class="graphviz" style="max-width: ${W}px" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">
${css(id)}
${out.join("\n")}
</svg>
`;
}

// Each diagram's svg, by name.
export const diagrams = {
  architecture: draw({
    name: "architecture",
    haiku: false,
    links: {
      "viboko/solid-blocks": "#solid-blocks",
      "viboko/solid-accord": "#solid-accord",
      "viboko/scratch-editor": "#scratch-editor-fork",
    },
  }),
  "two-apps": draw({
    name: "two-apps",
    haiku: true,
    links: Object.fromEntries(
      ["viboko/haiku-pad", "viboko/solid-blocks", "viboko/solid-accord", "viboko/scratch-editor"].map((repo) => [repo, gh(repo)]),
    ),
  }),
};
