// Draws the Roadmap page's timeline from _diagrams/roadmap-data.mjs, top to
// bottom, to _includes/diagrams/roadmap.svg, and lists the same releases as
// text in _includes/diagrams/roadmap-list.html, for anyone who can't see
// the diagram or would rather read it.
//
// Time runs down the page. Each track has a lane, and each release is a
// lozenge on its lane, with its short version in it, and its full version
// and what it adds beside it. Releases that are out share a row with the
// others that went out the same day: a dotted line runs through their
// lozenges to the date, with each one's version and what it adds below it.
//
// A line across the lanes marks today, between the releases that are out and
// those still to come. Its place only changes when a release goes out, but
// its date changes every day, so assets/js/roadmap.js writes it in the page,
// in UK time. On the day of the latest release, it hides the line, closes up
// the gap it leaves, and marks that release's date as today instead.
//
// Its colours are the site's custom properties, set in .roadmap-diagram in
// _sass/custom.scss, so it follows the light or dark scheme.
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { groups, phases } from "./roadmap-data.mjs";

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "_includes", "diagrams");

// Sizes, in the svg's own units: about a pixel each at the page's width.
const WIDTH = 1040;
const LANE_LEFT = 40; // The first lane
const LANE_GAP = 40; // Between lanes in a group
const GROUP_GAP = 18; // Added between groups
const HEADER = 154; // The lanes' names, above them
const TITLE_X = 44; // A phase's title, after its disclosure triangle
const DISCLOSURE_X = 24; // The middle of that triangle
const SUMMARY_LINE = 20; // A line of a phase's summary, in its heading
const SUMMARY_CHARS = 132; // A summary wraps after about this many characters
const NARROW_SUMMARY_CHARS = 54; // On a phone
const BAND_GAP = 14; // Above a phase's heading
const BAND_PAD = 10; // Below a phase's heading
const ROW_PAD = 11; // Above and below a release
const NAME_LINE = 20;
const NOTE_LINE = 20;
const NOTE_CHARS = 64; // A note wraps after about this many characters
const LOZENGE_WIDTH = 34;
const LOZENGE_HEIGHT = 20;
const END = 36; // Below the last release
const LANE_END = 12; // Each lane's dot, above the bottom
const LANE_DOT = 6; // Its radius
const LEADER_GAP = 18; // Between a dotted line's end and the text it leads to
const DATE_GAP = 22; // Below a date, above its releases
const ENTRY_GAP = 6; // Between the releases below a date
const TODAY = 44; // The line that marks today, with the space around it
const TODAY_WIDTH = 62; // Its lozenge
const DATE_CHAR = 9; // About how wide a date's characters are, until the script measures it
const POST_GAP = 14; // Before the link to a release's blog post
const ICON = 30; // A track's icon
const GROUP_ICON = 24; // A group's icon, beside its name
const NAME_CHAR = 8.2; // About how wide a group's name's characters are
const BRACKET_TOP = 50; // The bracket over a group of several lanes
const STATUS_ICON = 24; // A phase's tick, or its half-filled circle while in progress

// A release's short version, for its lozenge: 0.2 for v0.2.0, and 3 for
// the fork's v15.3.0-satchel.3, since the fork's lane already says the rest.
const shortVersion = (name) => {
  const fork = name.match(/-satchel\.(\d+)$/);
  if (fork) return fork[1];
  const version = name.match(/v(\d+)\.(\d+)\.\d+$/);
  if (!version) throw new Error(`No version in ${name}`);
  return `${version[1]}.${version[2]}`;
};

const escape = (text) =>
  String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

// Breaks a note, or a phase's summary, into lines of at most `chars`
// characters, at spaces.
const wrap = (text, chars = NOTE_CHARS) => {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && (line + " " + word).length > chars) {
      lines.push(line);
      line = word;
    } else {
      line = line ? line + " " + word : word;
    }
  }
  return [...lines, line];
};

// Each lane's x, and the colour of its group.
const lanes = new Map();
let x = LANE_LEFT;
for (const [g, group] of groups.entries()) {
  if (g > 0) x += GROUP_GAP;
  for (const lane of group.lanes) {
    lanes.set(lane.id, { ...lane, x, colour: group.colour });
    x += LANE_GAP;
  }
}
const lanesRight = x - LANE_GAP;
const NOTE_X = lanesRight + 44;
// Where the dotted lines stop, short of the box behind a hovered row's text.
const LEADER_END = NOTE_X - LEADER_GAP;
// How much of the diagram's width a phone shows: just the lanes. On a phone
// the script crops the lanes' names to it, and swaps the diagram for a
// narrow one drawn for it, where tapping a row shows its text in a card.
const NARROW_WIDTH = lanesRight + LANE_GAP;
const NARROW_ROW = 36; // A row on a phone, with nothing beside its lozenges

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const isoDate = (date) => {
  const day = new Date(`${date} 12:00 UTC`);
  if (Number.isNaN(day.getTime())) throw new Error(`Not a date: ${date}`);
  return day.toISOString().slice(0, 10);
};

// A phase's heading: its title, with its month and status beside it, and
// its summary below. On a phone, the month goes above the title.
const bandHeight = (lines, narrow) => (narrow ? 86 : 78) + (lines - 1) * SUMMARY_LINE;

// Lays out the phases and releases, top to bottom. Each row is a date
// with the releases that went out on it, or a single release still to come.
// Today's line goes before the first release still to come. On a phone
// (`narrow`), each row is only as tall as its lozenges need.
const layout = (narrow) => {
  let y = HEADER;
  const bands = [];
  const rows = [];
  let todayY;
  const placeToday = () => {
    todayY = y + TODAY / 2;
    y += TODAY;
  };
  for (const [m, phase] of phases.entries()) {
    const top = y;
    y += BAND_GAP;
    const summary = wrap(phase.summary, narrow ? NARROW_SUMMARY_CHARS : SUMMARY_CHARS);
    const height = bandHeight(summary.length, narrow);
    bands.push({
      top,
      y,
      height,
      number: m,
      title: phase.title,
      when: phase.when,
      summary,
      // Out already, if every one of its releases has its date.
      out: phase.releases.every(({ date }) => date),
    });
    y += height + BAND_PAD;
    for (const item of phase.releases) {
      const entries = (item.releases ?? [item]).map((release) => {
        const lane = lanes.get(release.lane);
        if (!lane) throw new Error(`No lane called ${release.lane}`);
        return { ...release, lane, lines: wrap(release.note) };
      });
      if (!item.date && todayY === undefined) placeToday();
      const top = y + ROW_PAD;
      const id = slug(item.date ?? entries[0].name);
      if (narrow) {
        rows.push({ id, date: item.date, entries, lineY: y + NARROW_ROW / 2 });
        y += NARROW_ROW;
      } else if (item.date) {
        // The lozenges in a line, and the releases below it, left to right.
        entries.sort((a, b) => a.lane.x - b.lane.x);
        const lineY = top + LOZENGE_HEIGHT / 2;
        let entryTop = lineY + DATE_GAP;
        for (const entry of entries) {
          entry.top = entryTop;
          entryTop += NAME_LINE + entry.lines.length * NOTE_LINE + ENTRY_GAP;
        }
        rows.push({ id, date: item.date, post: item.post, entries, lineY });
        y = entryTop - ENTRY_GAP + ROW_PAD;
      } else {
        const [entry] = entries;
        entry.top = top;
        rows.push({ id, entries, lineY: top + NAME_LINE - 6 });
        y = top + NAME_LINE + entry.lines.length * NOTE_LINE + ROW_PAD;
      }
    }
    if (narrow) y += BAND_PAD;
  }
  if (todayY === undefined) placeToday();
  return { bands, rows, todayY, height: y + END };
};

// The lanes' names, in an svg of their own the same width as the diagram, so
// they scale alike, which sticks to the top of the window as the page
// scrolls.
const svg = [];
svg.push(
  `<div class="roadmap__sticky">`,
  `<svg class="roadmap roadmap--header" viewBox="0 0 ${WIDTH} ${HEADER}" data-narrow-width="${NARROW_WIDTH}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">`,
);

// The lanes' names, read upwards, each under its icon, with a bracket over a
// group of several, and the group's icon beside its name.
svg.push(`<g class="roadmap__header">`);
for (const group of groups) {
  const first = lanes.get(group.lanes[0].id);
  const last = lanes.get(group.lanes.at(-1).id);
  const several = group.lanes.length > 1;
  for (const lane of group.lanes) {
    const { x: lx } = lanes.get(lane.id);
    svg.push(
      `<text class="roadmap__lane-name roadmap--${group.colour}${several ? "" : " roadmap__lane-name--group"}" transform="translate(${lx + 5} ${HEADER - 10}) rotate(-90)">${escape(lane.label)}</text>`,
    );
  }
  if (several) {
    const top = BRACKET_TOP;
    const middle = (first.x + last.x) / 2;
    const nameWidth = group.name.length * NAME_CHAR;
    const iconGap = group.icon ? GROUP_ICON + 6 : 0;
    const left = middle - (iconGap + nameWidth) / 2;
    svg.push(
      `<path class="roadmap__bracket roadmap-stroke--${group.colour}" d="M${first.x} ${top + 10} V${top} H${last.x} V${top + 10}"/>`,
    );
    if (group.icon) {
      svg.push(
        `<image href="${group.icon}" x="${left}" y="${top - 10 - GROUP_ICON + 5}" width="${GROUP_ICON}" height="${GROUP_ICON}"/>`,
      );
    }
    svg.push(
      `<text class="roadmap__group-name roadmap--${group.colour}" x="${left + iconGap}" y="${top - 10}">${escape(group.name)}</text>`,
    );
  } else if (group.icon) {
    svg.push(
      `<image href="${group.icon}" x="${first.x - ICON / 2}" y="${BRACKET_TOP - ICON - 4}" width="${ICON}" height="${ICON}"/>`,
    );
  }
}
svg.push(`</g>`);
svg.push(`</svg>`, `</div>`);

// A phase's status icon, centred on (x, y): a tick in a filled circle once
// it's complete, and a half-filled circle in a ring while it's in progress.
const statusIcon = (status, x, y) =>
  status === "complete"
    ? `<g class="roadmap__status-icon roadmap__status-icon--complete" transform="translate(${x} ${y})">` +
      `<circle r="${STATUS_ICON / 2}"/><path d="M-5.5 0.5l3.5 3.5 7.5-8"/></g>`
    : `<g class="roadmap__status-icon roadmap__status-icon--current" transform="translate(${x} ${y})">` +
      `<circle r="${STATUS_ICON / 2 - 1}"/><circle r="6"/><path d="M0 -6a6 6 0 0 1 0 12z"/></g>`;

// A release's lozenge, on its lane, with its short version, and a box around
// it to tap, a little bigger than it.
const lozenge = ({ lane, name }, lineY) => [
  `<rect class="roadmap__tap" x="${lane.x - LANE_GAP / 2}" y="${lineY - 18}" width="${LANE_GAP}" height="36"/>`,
  `<rect class="roadmap__lozenge roadmap--${lane.colour}" x="${lane.x - LOZENGE_WIDTH / 2}" y="${lineY - LOZENGE_HEIGHT / 2}" width="${LOZENGE_WIDTH}" height="${LOZENGE_HEIGHT}" rx="${LOZENGE_HEIGHT / 2}"/>`,
  `<text class="roadmap__version" x="${lane.x}" y="${lineY + 4.5}">${escape(shortVersion(name))}</text>`,
];

// The TODAY lozenge, at `x`, which the script moves along to just after the
// date before it, but for on a phone. `hidden` hides it until the script
// shows it.
const todayLozenge = (lineY, x, hidden) =>
  `<g class="roadmap__today-lozenge"${hidden ? ' display="none"' : ""} transform="translate(${x} 0)">` +
  `<rect class="roadmap__today-fill" x="0" y="${lineY - LOZENGE_HEIGHT / 2}" width="${TODAY_WIDTH}" height="${LOZENGE_HEIGHT}" rx="${LOZENGE_HEIGHT / 2}"/>` +
  `<text class="roadmap__today-text" x="${TODAY_WIDTH / 2}" y="${lineY + 4.5}">TODAY</text>` +
  `</g>`;

// Today's line's TODAY lozenge is a link to itself: /roadmap/#today. On a
// phone, the id stays with the full diagram's, as a row's does, and the
// script scrolls to this one. On the day of a release, the script moves the
// id to that release's row instead, whose TODAY lozenge is inside the row's
// own link, so can't be a link of its own.
const todayLink = (lineY, x, narrow) =>
  `<a class="roadmap__today-link" ${narrow ? "data-today" : 'id="today"'} href="#today" tabindex="-1">` +
  todayLozenge(lineY, x, false) +
  `</a>`;

// An address in a note, such as solid-blocks.viboko.dev, is a link to the
// site. The note is inside its row's own link, and links can't nest, so the
// address is left unpainted there, and drawn again in a link beside it, in
// the same place: the same text, with only the address painted.
const SITE = /[a-z0-9-]+\.viboko\.dev/;
const noteY = (top, i) => top + NAME_LINE + (i + 1) * NOTE_LINE - 3;
const noteLine = (line, y) => {
  const site = line.match(SITE);
  if (!site) return `<text class="roadmap__note" x="${NOTE_X}" y="${y}">${escape(line)}</text>`;
  const [before, after] = [line.slice(0, site.index), line.slice(site.index + site[0].length)];
  return (
    `<text class="roadmap__note" x="${NOTE_X}" y="${y}">${escape(before)}` +
    `<tspan class="roadmap__note-gap">${site[0]}</tspan>${escape(after)}</text>`
  );
};
const noteLinks = (entries) =>
  entries.flatMap(({ lines, top }) =>
    lines.flatMap((line, i) => {
      const site = line.match(SITE);
      if (!site) return [];
      return [
        `<a class="roadmap__site" href="https://${site[0]}/" target="_blank" rel="noopener" tabindex="-1">` +
          `<text class="roadmap__note" x="${NOTE_X}" y="${noteY(top, i)}">` +
          `<tspan class="roadmap__note-gap">${escape(line.slice(0, site.index))}</tspan>` +
          `<tspan class="roadmap__site-text">${site[0]}</tspan></text></a>`,
      ];
    }),
  );

// A release's full version, and what it adds below it.
const details = ({ lane, name, lines, top }) => [
  `<text class="roadmap__name roadmap--${lane.colour}" x="${NOTE_X}" y="${top + NAME_LINE - 1}">${escape(name)}</text>`,
  ...lines.map((line, i) => noteLine(line, noteY(top, i))),
];

// A link to the blog post about a day's releases, after its date, with the
// icon the Releases page uses for one. It can't be inside the row's own
// link, so it's beside it, in the row's group, which hovering either
// highlights. The script moves it along to just after the date, and after
// the TODAY lozenge on the day.
const postLink = (row) => {
  const x = NOTE_X + row.date.length * DATE_CHAR + POST_GAP;
  return [
    `<a class="roadmap__post" href="${row.post}" tabindex="-1" transform="translate(${x} 0)">`,
    `<rect class="roadmap__post-area" x="-6" y="${row.lineY - 13}" width="100" height="26" rx="6"/>`,
    `<svg class="roadmap__post-icon" x="0" y="${row.lineY - 9}" width="17" height="17" viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h7M9 17h5"/></svg>`,
    `<text class="roadmap__post-text" x="23" y="${row.lineY + 5}">Blog post</text>`,
    `</a>`,
  ];
};

// Draws the diagram below the lanes' names: the full one, with each row's
// text beside it, or (`narrow`) the one for a phone, with only the lanes.
const body = (narrow) => {
  const { bands, rows, todayY, height } = layout(narrow);
  const width = narrow ? NARROW_WIDTH : WIDTH;

  // The latest release's date, as yyyy-mm-dd, for the script to compare with
  // today's.
  const latest = rows.filter((row) => row.date).at(-1);

  // Where each lane starts: at its first release.
  const firstDot = new Map();
  for (const row of rows) {
    for (const { lane } of row.entries) {
      if (!firstDot.has(lane.id)) firstDot.set(lane.id, row.lineY);
    }
  }

  // Each phase is a section the script can collapse: its heading, and its
  // body below, which hides, while the sections after it move up. A section
  // runs from the gap above its heading to the next one's.
  const sections = bands.map((band, i) => ({
    band,
    top: band.top,
    bodyTop: band.y + band.height,
    end: bands[i + 1]?.top ?? height,
    head: [],
    body: [],
    across: [], // The lanes' stretch across today's line, hidden with it
    below: [], // Below today's line
  }));
  const sectionAt = (y) => sections.findLast((section) => section.top <= y);

  // In the section with today's line, what's drawn below it goes in a group
  // of its own, which the script moves up on the day of a release, to close
  // up the line's gap, along with the sections after it.
  const todayTop = todayY - TODAY / 2;
  const todayBottom = todayY + TODAY / 2;
  const todaySection = sectionAt(todayY);
  const bucket = (y) => {
    const section = sectionAt(y);
    if (y < section.bodyTop) return section.head;
    if (section !== todaySection || y < todayTop) return section.body;
    return y < todayBottom ? section.across : section.below;
  };
  const place = (y1, y2, parts) => bucket(y1).push(...parts);

  // The lanes: faint until their first release, then in their colour, each
  // split at the sections' headings and at today's line.
  const laneLine = (lane, className, y1, y2) => {
    const cuts = [
      y1,
      ...sections.flatMap(({ top, bodyTop }) => [top, bodyTop]),
      todayTop,
      todayBottom,
      y2,
    ]
      .filter((y) => y >= y1 && y <= y2)
      .sort((a, b) => a - b);
    for (const [i, from] of cuts.entries()) {
      const to = cuts[i + 1];
      if (to > from) {
        bucket((from + to) / 2).push(`<line class="${className}" x1="${lane.x}" y1="${from}" x2="${lane.x}" y2="${to}"/>`);
      }
    }
  };
  // Each lane ends with a dot.
  for (const lane of lanes.values()) {
    const start = firstDot.get(lane.id) ?? height;
    laneLine(lane, "roadmap__lane-before", HEADER, start);
    if (start < height) {
      laneLine(lane, `roadmap__lane roadmap-stroke--${lane.colour}`, start, height - LANE_END);
      bucket(height - LANE_END).push(
        `<circle class="roadmap--${lane.colour}" cx="${lane.x}" cy="${height - LANE_END}" r="${LANE_DOT}"/>`,
      );
    }
  }

  // The phases' headings, drawn over the lanes: a disclosure triangle, then
  // the phase's number and title on the left, and on the right its month,
  // whether it's complete, in progress or planned, and an icon for the first
  // two, with its summary below. The phase in progress is the first that
  // isn't out. On a phone, the month goes above the title, and the status,
  // centred, on the right. Each heading is a link to itself, as each row is,
  // by its number: /roadmap/#phase-2. On a phone, the id stays with the full
  // diagram's heading, and the script scrolls to this one instead. With the
  // script, a heading collapses or expands its phase. The box is inset by a
  // unit, so its border isn't cut off at the svg's edges.
  const current = bands.find(({ out }) => !out);
  const statusOf = (band) => (band.out ? "complete" : band === current ? "current" : "planned");
  for (const band of bands) {
    const status = statusOf(band);
    const label = { complete: "COMPLETE", current: "IN PROGRESS", planned: "PLANNED" }[status];
    const titleY = band.y + (narrow ? 46 : 34);
    const iconY = band.y + (narrow ? 34 : 28);
    const iconX = width - 20 - STATUS_ICON / 2;
    const metaEnd = status === "planned" ? width - 20 : iconX - STATUS_ICON / 2 - 10;
    const id = `phase-${band.number}`;
    // The month of a phase still to come is only roughly when it's aimed
    // at: ~ says so.
    const when = `${band.out ? "" : "~"}${escape(band.when)}`;
    place(band.y, band.y + band.height, [
      `<a class="roadmap__phase" ${narrow ? "data-phase" : "id"}="${id}" href="#${id}" tabindex="-1">`,
      `<rect class="roadmap__band roadmap__band--${status}" x="1" y="${band.y}" width="${width - 2}" height="${band.height}" rx="12"/>`,
      `<path class="roadmap__disclosure" d="M${DISCLOSURE_X - 6} ${titleY - 10} h12 l-6 7 z"/>`,
      ...(narrow
        ? [
            `<text class="roadmap__when" x="${TITLE_X}" y="${band.y + 22}">${when}</text>`,
            `<text class="roadmap__status roadmap__status--${status}" x="${metaEnd}" y="${iconY + 4.5}">${label}</text>`,
          ]
        : [
            `<text class="roadmap__meta" x="${metaEnd}" y="${titleY - 1}"><tspan class="roadmap__when">${when}</tspan>` +
              `<tspan class="roadmap__status roadmap__status--${status}" dx="14">${label}</tspan></text>`,
          ]),
      `<text class="roadmap__title" x="${TITLE_X}" y="${titleY}"><tspan class="roadmap__number">${band.number}</tspan>  ${escape(band.title)}</text>`,
      ...band.summary.map(
        (line, i) =>
          `<text class="roadmap__summary" x="${TITLE_X}" y="${titleY + (narrow ? 24 : 26) + i * SUMMARY_LINE}">${escape(line)}</text>`,
      ),
      ...(status === "planned" ? [] : [statusIcon(status, iconX, iconY)]),
      `</a>`,
    ]);
  }

  // Each row is a link to itself, by an id from its date, or from its
  // release if it has none: /roadmap/#30-november-2026,
  // /roadmap/#browser-v0-2-0. A rounded box behind its text, transparent
  // until the row is hovered, focused or linked to, also gives the pointer
  // something to land on between lines. On a phone, the row has the same
  // link, but the id stays with the full diagram's row, whose text the
  // script shows in a card when it's tapped. The svgs are hidden from screen
  // readers, which have the list below them, so the links are left out of
  // the tab order.
  const ids = new Set();
  const item = (row, parts, beside = []) => {
    if (ids.has(row.id)) throw new Error(`Two rows with the id ${row.id}`);
    ids.add(row.id);
    if (narrow) {
      return [
        `<g class="roadmap__row">`,
        `<a class="roadmap__item" data-row="${row.id}" href="#${row.id}" tabindex="-1">`,
        ...parts,
        `</a>`,
        `</g>`,
      ];
    }
    const last = row.entries.at(-1);
    const top = Math.min(row.lineY - 14, row.entries[0].top) - 6;
    const bottom = last.top + NAME_LINE + last.lines.length * NOTE_LINE + 8;
    return [
      `<g class="roadmap__row">`,
      `<a class="roadmap__item" id="${row.id}" href="#${row.id}" tabindex="-1">`,
      `<rect class="roadmap__highlight" x="${NOTE_X - 12}" y="${top}" width="${WIDTH - NOTE_X}" height="${bottom - top}" rx="10"/>`,
      ...parts,
      `</a>`,
      ...beside,
      `</g>`,
    ];
  };

  // On a phone, the latest release's row has a TODAY lozenge too, hidden
  // but for its day, with no date to go after: it goes in the middle of the
  // widest gap between the row's lozenges, or between them and the edges,
  // so it never covers one.
  const todayGap = (xs) => {
    const edges = [0, ...[...xs].sort((a, b) => a - b).flatMap((x) => [x - LOZENGE_WIDTH / 2, x + LOZENGE_WIDTH / 2]), width];
    let best = [0, 0];
    for (let i = 0; i < edges.length; i += 2) {
      if (edges[i + 1] - edges[i] > best[1] - best[0]) best = [edges[i], edges[i + 1]];
    }
    return (best[0] + best[1] - TODAY_WIDTH) / 2;
  };

  // The releases. One still to come has a dotted line from its lozenge to
  // its version. Those out already have one line through all their lozenges
  // to their date, in their colour if they share one, with their versions
  // below. The latest has a TODAY lozenge after its date, hidden but for its
  // day. On a phone, there's nothing beside the lozenges, so they have no
  // dotted line, but those out already still share theirs.
  for (const row of rows) {
    const { entries, lineY } = row;
    const end = narrow ? lineY : entries.at(-1).top;
    const xs = entries.map(({ lane }) => lane.x);
    const shared = narrow ? Math.max(...xs) - LOZENGE_WIDTH / 2 : LEADER_END;
    if (row.date) {
      const colours = new Set(entries.map(({ lane }) => lane.colour));
      const stroke = colours.size === 1 ? `roadmap-stroke--${[...colours][0]}` : "roadmap__leader--mixed";
      const first = Math.min(...xs);
      place(lineY, end, item(row, [
        ...(shared > first + LOZENGE_WIDTH / 2 + 4
          ? [`<line class="roadmap__leader ${stroke}" x1="${first + LOZENGE_WIDTH / 2 + 4}" y1="${lineY}" x2="${shared}" y2="${lineY}"/>`]
          : []),
        ...entries.flatMap((entry) => lozenge(entry, lineY)),
        ...(narrow
          ? row === latest
            ? [
                `<g class="roadmap__dated" data-date="${isoDate(row.date)}">`,
                todayLozenge(lineY, todayGap(xs), true),
                `</g>`,
              ]
            : []
          : [
              `<g class="roadmap__dated"${row === latest ? ` data-date="${isoDate(row.date)}"` : ""}>`,
              `<text class="roadmap__date" x="${NOTE_X}" y="${lineY + 5}">${escape(row.date)}</text>`,
              ...(row === latest ? [todayLozenge(lineY, NOTE_X, true)] : []),
              `</g>`,
              ...entries.flatMap(details),
            ]),
      ], narrow ? [] : [...(row.post ? postLink(row) : []), ...noteLinks(entries)]));
    } else {
      const [entry] = entries;
      place(lineY, end, item(row, [
        ...(narrow
          ? []
          : [`<line class="roadmap__leader roadmap-stroke--${entry.lane.colour}" x1="${entry.lane.x + LOZENGE_WIDTH / 2 + 4}" y1="${lineY}" x2="${LEADER_END}" y2="${lineY}"/>`]),
        ...lozenge(entry, lineY),
        ...(narrow ? [] : details(entry)),
      ], narrow ? [] : noteLinks(entries)));
    }
  }

  // Today's line, across the lanes, with today's date and the TODAY lozenge.
  // The date is left empty for the script to fill in. The line, from the
  // first lane, and the lanes' stretch across it, over it, are drawn first,
  // in a group, so they hide together. On a phone, the line
  // ends at the last lane, with the TODAY lozenge in its middle, and no date.
  const lineEnd = narrow ? lanesRight : LEADER_END;
  const lozengeX = narrow ? (LANE_LEFT + lanesRight - TODAY_WIDTH) / 2 : NOTE_X;
  // On a phone, the latest release's row has a today line of its own, hidden
  // but for its day, behind the lanes like today's, since TODAY has no date
  // there to say what it marks.
  const releaseLine =
    narrow && latest
      ? `<line class="roadmap__today-line roadmap__release-line" display="none" x1="${LANE_LEFT}" y1="${latest.lineY}" x2="${lanesRight}" y2="${latest.lineY}"/>`
      : "";
  return [
    `<div class="roadmap__clip">`,
    `<svg class="roadmap roadmap--${narrow ? "narrow" : "wide"}" viewBox="0 ${HEADER} ${width} ${height - HEADER}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">`,
    ...sections.flatMap((section) => {
      const isToday = section === todaySection;
      return [
        `<g class="roadmap__section" data-phase="${section.band.number}" data-status="${statusOf(section.band)}" data-collapse="${section.end - section.bodyTop}">`,
        `<g class="roadmap__section-body">`,
        ...(releaseLine && sectionAt(latest.lineY) === section ? [releaseLine] : []),
        ...(isToday
          ? [
              `<g class="roadmap__today" data-gap="${TODAY}"${latest ? ` data-release="${isoDate(latest.date)}"` : ""}>`,
              `<line class="roadmap__today-line" x1="${LANE_LEFT}" y1="${todayY}" x2="${lineEnd}" y2="${todayY}"/>`,
              ...section.across,
              `</g>`,
            ]
          : []),
        ...section.body,
        ...(isToday
          ? [
              `<g class="roadmap__today" data-gap="${TODAY}">`,
              ...(narrow ? [] : [`<text class="roadmap__today-date" x="${NOTE_X}" y="${todayY + 5}"></text>`]),
              todayLink(todayY, lozengeX, narrow),
              `</g>`,
              `<g class="roadmap__below-today">`,
              ...section.below,
              `</g>`,
            ]
          : []),
        `</g>`,
        // The heading after its body, so it's drawn over the lanes' ends.
        `<g class="roadmap__section-head">`,
        ...section.head,
        `</g>`,
        `</g>`,
      ];
    }),
    `</svg>`,
    `</div>`,
  ];
};

svg.push(...body(false), ...body(true));
await writeFile(path.join(outDir, "roadmap.svg"), svg.join("\n") + "\n");

// The same releases, as text.
const list = [`<ol class="roadmap-list">`];
for (const [m, phase] of phases.entries()) {
  const releases = phase.releases.flatMap((item) => item.releases ?? [item]);
  // ~ is read out as "tilde", so its title says what it means.
  // A phase that's out gives the dates of its releases instead.
  const out = phase.releases.every(({ date }) => date);
  const when = !out
    ? `<abbr title="approximately">~</abbr>${escape(phase.when)}`
    : escape(
        phase.releases
          .map(({ date }) => date)
          .filter(Boolean)
          .join(", "),
      );
  const posts = phase.releases
    .filter(({ post }) => post)
    .map(({ post, date }) => ` <a href="${post}">Blog post<span class="sr-only"> about ${escape(date)}</span></a>`)
    .join("");
  list.push(
    `  <li value="${m}">`,
    `    <strong>${escape(phase.title)}</strong> <span class="roadmap-list__when">(${when})</span>${posts}`,
    `    <p class="roadmap-list__summary">${escape(phase.summary)}</p>`,
    `    <ul>`,
    ...releases.map(
      (release) =>
        `      <li>${escape(release.name)}: ${escape(release.note).replace(SITE, (site) => `<a href="https://${site}/" target="_blank" rel="noopener">${site}</a>`)}</li>`,
    ),
    `    </ul>`,
    `  </li>`,
  );
}
list.push(`</ol>`);
await writeFile(path.join(outDir, "roadmap-list.html"), list.join("\n") + "\n");
