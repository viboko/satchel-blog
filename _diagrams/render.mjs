// Renders each _diagrams/<name>.dot to _includes/diagrams/<name>.svg, to be
// put inline in a page with {% include diagrams/<name>.svg %}, and to
// assets/images/diagrams/<name>.png, a picture of it to use as a post's
// `image`, which also shows in links to the post shared elsewhere. The
// architecture diagrams, drawn by hand in architecture.mjs, are put out the
// same way.
//
// The .dot files use placeholder colours, which become the site's custom
// properties here, so a diagram follows the light or dark scheme. Images are
// named by file name, and looked up in assets/images.
import { Graphviz } from "@hpcc-js/wasm-graphviz";
import puppeteer from "puppeteer";
import { readFile, readdir, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { diagrams as handDrawn, images as handDrawnImages } from "./architecture.mjs";

const root = path.resolve(import.meta.dirname, "..");
const sourceDir = path.join(root, "_diagrams");
const outDir = path.join(root, "_includes", "diagrams");
const imageDir = "/assets/images";
const pictureDir = path.join(root, "assets", "images", "diagrams");

const COLOURS = {
  "#000001": "var(--color-surface)", // A node's background
  "#000002": "var(--color-accent)", // A node's border
  "#000003": "var(--color-text)", // Text
  "#000004": "var(--color-link)", // Arrows
  "#000005": "var(--color-band-bg)", // A group's background
  "#000006": "var(--color-border)", // A group's border
  "#000007": "var(--color-text-muted)", // Arrows' labels
  "#000008": "var(--diagram-external-bg)", // Other people's code: background
  "#000009": "var(--diagram-external-border)", // Other people's code: a group's border
  "#00000a": "var(--diagram-external-accent)", // Other people's code: a node's border
};

// Graphviz sizes the boxes from Helvetica's metrics, so the text is drawn in
// Helvetica, or Arial, whose widths match, to fit them.
const FONT = "Helvetica, Arial, sans-serif";

// A link's box (the first path or polygon in its link) deepens a little when
// hovered or focused, keeping its own colour: mixed with some of the text
// colour, so darker in the light scheme and lighter in the dark one. Nodes
// with no link of their own inside a linked group (marked .passthrough) let
// the pointer through to the group. In a group marked .label-link, only the
// label is a link, but hovering it highlights the whole group. Linked text in
// the colour of a link is underlined here, because Graphviz's own <U> sets
// text slightly higher than the text beside it.
const linkCss = (svg) =>
  [
    `${svg} a :is(path, polygon):first-of-type { transition: fill 0.15s; }`,
    ...Object.entries(COLOURS).map(
      ([placeholder, colour]) =>
        `${svg} a:is(:hover, :focus-visible) :is(path, polygon):first-of-type[fill="${placeholder}"] { fill: color-mix(in srgb, ${colour} 90%, var(--color-text)); }`,
    ),
    `${svg} a text[fill="#000004"] { text-decoration: underline; }`,
    `${svg} .passthrough { pointer-events: none; }`,
    `${svg} .label-link a > :is(path, polygon):first-of-type { pointer-events: none; }`,
  ].join("\n");

// The site's palette, light and dark, read from _sass/custom.scss: the
// custom properties a diagram uses, as `--name: value;` declarations. The
// picture of a diagram is drawn on a page of its own, where the site's
// custom properties don't reach, so it carries its own copy.
const scss = await readFile(path.join(root, "_sass", "custom.scss"), "utf8");
const used = new Set(Object.values(COLOURS).map((colour) => colour.match(/--[\w-]+/)[0]));
used.add("--color-bg");
const declarations = (block) =>
  [...block.matchAll(/(--[\w-]+):\s*(#[0-9a-fA-F]+)\s*;/g)]
    .filter(([, property]) => used.has(property))
    .map(([, property, value]) => `${property}: ${value};`)
    .join(" ");
const rootLight = scss.match(/^:root \{([\s\S]*?)^\}/m)[1];
const rootDark = scss.match(/@media \(prefers-color-scheme: dark\) \{\s*:root \{([\s\S]*?)\n {2}\}/)[1];
const diagramBlock = scss.match(/^\.graphviz-diagram \{([\s\S]*?)^\}/m)[1];
const [diagramLight, diagramDark] = diagramBlock.split("@media (prefers-color-scheme: dark)");
const palette = (selector) =>
  `${selector} { ${declarations(rootLight)} ${declarations(diagramLight)} }\n` +
  `@media (prefers-color-scheme: dark) { ${selector} { ${declarations(rootDark)} ${declarations(diagramDark)} } }`;

// A picture's size: a post's picture is shown at 4:3.
const PICTURE_WIDTH = 1200;
const PICTURE_RATIO = 4 / 3;
const PICTURE_MARGIN = 24;

// Draws the picture in the light scheme, in a headless browser.
const browser = await puppeteer.launch();
const tab = await browser.newPage();
await tab.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);

const graphviz = await Graphviz.load();
await mkdir(outDir, { recursive: true });
await mkdir(pictureDir, { recursive: true });

for (const file of (await readdir(sourceDir)).filter((f) => f.endsWith(".dot"))) {
  const name = path.basename(file, ".dot");
  const source = await readFile(path.join(sourceDir, file), "utf8");

  // Graphviz needs each image's size to lay it out, which it takes from the
  // image's viewBox; the table cell that holds it fixes the size it's drawn at.
  const images = await Promise.all(
    [...new Set([...source.matchAll(/SRC="([^"]+)"/g)].map(([, src]) => src))].map(async (src) => {
      const file = await readFile(path.join(root, imageDir, src), "utf8");
      const [, , width, height] = file.match(/viewBox="([^"]+)"/)[1].trim().split(/[\s,]+/);
      return { path: src, width: `${width}px`, height: `${height}px` };
    }),
  );

  let svg = graphviz.dot(source, "svg", { images });

  // Drop the XML prolog and comments: the svg goes inline in a page.
  svg = svg.replace(/^[\s\S]*?(?=<svg)/, "").replace(/<!--[\s\S]*?-->\n?/g, "");

  // Scale to the column's width, keeping the natural size as a maximum.
  svg = svg.replace(
    /<svg width="([\d.]+)pt" height="([\d.]+)pt"/,
    (_, w) => `<svg id="diagram-${name}" class="graphviz" style="max-width: ${w}pt"`,
  );

  // Images by their path on the site.
  svg = svg.replace(
    /<image xlink:href="([^"]+)"/g,
    (_, src) => `<image href="${imageDir}/${path.basename(src)}"`,
  );

  // Links (a node's URL) out of the site open in a new tab, like its other
  // links out (the .dot file sets their target); links within the page don't.
  svg = svg.replace(/<a xlink:href="(https?:[^"]+)"/g, '<a href="$1" rel="noopener"');
  svg = svg.replace(/<a xlink:href="([^"]+)"/g, '<a href="$1"');

  // Graphviz's own title for the graph and each node only repeats ids.
  svg = svg.replace(/<title>[^<]*<\/title>\n?/g, "");

  // Graphviz's ids (node1, clust1, and the ids the .dot file gives) are only
  // unique within the diagram, so prefix them with its name.
  svg = svg.replace(/(<(?!svg)[a-z]+ [^>]*?)id="([^"]+)"/g, `$1id="${name}-$2"`);

  // Presentation attributes can't hold var(), so style rules that match the
  // placeholders override them.
  const css = Object.entries(COLOURS)
    .flatMap(([placeholder, colour]) => [
      `#diagram-${name} [fill="${placeholder}"] { fill: ${colour}; }`,
      `#diagram-${name} [stroke="${placeholder}"] { stroke: ${colour}; }`,
    ])
    .join("\n");
  svg = svg.replace(
    /(<svg[^>]*>)/,
    `$1\n<style>\n${css}\n${linkCss(`#diagram-${name}`)}\n#diagram-${name} text { font-family: ${FONT}; }\n</style>`,
  );

  await publish(name, svg, images.map((image) => image.path));
}

// Writes a diagram's svg to _includes/diagrams/, and draws its picture.
// `images` are the file names of the images it uses, in assets/images.
async function publish(name, svg, images) {
  await writeFile(path.join(outDir, `${name}.svg`), svg);
  console.log(`_includes/diagrams/${name}.svg`);

  // The picture: the same diagram, with its own palette and its images built
  // in, on the page's background, with a margin that makes it 4:3, drawn to
  // a PNG.
  let picture = svg;
  for (const src of images) {
    const data = await readFile(path.join(root, imageDir, src));
    picture = picture.replaceAll(
      `href="${imageDir}/${src}"`,
      `href="data:image/svg+xml;base64,${data.toString("base64")}"`,
    );
  }
  const [, , width, height] = picture.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
  let w = width + 2 * PICTURE_MARGIN;
  let h = height + 2 * PICTURE_MARGIN;
  if (w / h < PICTURE_RATIO) w = h * PICTURE_RATIO;
  else h = w / PICTURE_RATIO;
  const [x, y] = [(width - w) / 2, (height - h) / 2];
  picture = picture
    .replace(
      /<svg id="([^"]+)" class="graphviz" style="[^"]*"\s+viewBox="[^"]+"/,
      `<svg id="$1" width="${PICTURE_WIDTH}" height="${Math.round(PICTURE_WIDTH / PICTURE_RATIO)}" viewBox="${x} ${y} ${w} ${h}"`,
    )
    .replace("<style>\n", `<style>\n${palette(`#diagram-${name}`)}\n`)
    .replace(
      "</style>",
      `</style>\n<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill: var(--color-bg)"/>`,
    );
  await tab.setViewport({ width: PICTURE_WIDTH, height: Math.round(PICTURE_WIDTH / PICTURE_RATIO) });
  await tab.setContent(`<!doctype html><body style="margin: 0">${picture}</body>`, { waitUntil: "load" });
  await (await tab.$("svg")).screenshot({ path: path.join(pictureDir, `${name}.png`) });
  console.log(`assets/images/diagrams/${name}.png`);
}

for (const [name, svg] of Object.entries(handDrawn)) await publish(name, svg, handDrawnImages);

await browser.close();
