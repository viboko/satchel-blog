// The releases on the Roadmap page, from the release plan in satchel-notes
// (notes/roadmap/release-plan.md). _diagrams/roadmap.mjs draws them as a
// timeline, one lane for each track, and lists them for screen readers.
//
// Releases that are out are grouped by the day they went out, with its
// `date`: releases that go out together, with one blog post between them,
// share a line on the diagram, with a link to the `post` about them. Each
// phase has a `when`, the month it came out, or for one still to come,
// the month it's aimed at, which the diagram marks as approximate.

// The tracks, in order, each a group of one or more lanes. A group's colour
// is one of the `--roadmap-*` custom properties in _sass/custom.scss, and its
// icon, if it has one, is shown above its lane's name, or beside the name of
// a group of several.
export const groups = [
  {
    name: "Solid Blocks",
    colour: "blocks",
    icon: "/assets/images/solid-blocks-icon.svg",
    lanes: [{ id: "solid-blocks", label: "Solid Blocks" }],
  },
  {
    name: "Solid Accord",
    colour: "accord",
    icon: "/assets/images/solid-accord-icon.svg",
    lanes: [
      { id: "core", label: "core" },
      { id: "browser", label: "browser" },
      { id: "vocabulary", label: "vocabulary" },
      { id: "save-button", label: "save button" },
      { id: "agent", label: "agent" },
      { id: "dashboard", label: "dashboard" },
    ],
  },
  {
    name: "Scratch's editor",
    colour: "editor",
    lanes: [{ id: "scratch-editor", label: "scratch-editor" }],
  },
  {
    name: "Haiku Pad",
    colour: "haiku",
    icon: "/assets/images/haiku-pad-icon.svg",
    lanes: [{ id: "haiku-pad", label: "Haiku Pad" }],
  },
];

// The phases, in order, each with a `summary` of what it does, and its
// releases in the order they go out. `name` is the release's title on
// the diagram, and `note` what it adds, kept to a line or two.
export const phases = [
  {
    when: "November 2026",
    title: "The first public version",
    summary:
      "Solid Blocks goes live: a child can save a Scratch project to their own Pod. The libraries it's built on are released too, for any app to use.",
    releases: [
      {
        date: "30 November 2026",
        post: "/blog/2026-11-30-solid-blocks-v0-1-0/",
        releases: [
          {
            lane: "scratch-editor",
            name: "scratch-editor v15.3.0-satchel.1",
            note: "The editor, with its hooks, as a bundle for an app to build on",
          },
          {
            lane: "core",
            name: "core v0.1.0",
            note: "An app's Client ID Document, and the Vite plugin that serves it",
          },
          {
            lane: "browser",
            name: "browser v0.1.0",
            note: "One current work per app, saved in the browser and to the child's Pod",
          },
          {
            lane: "vocabulary",
            name: "vocabulary v0.1.0",
            note: "The shape that says what a saved work is, and a check for it",
          },
          {
            lane: "save-button",
            name: "save button v0.1.0",
            note: "The split Save button",
          },
          {
            lane: "solid-blocks",
            name: "Solid Blocks v0.1.0",
            note: "Live at solid-blocks.viboko.dev: save a Scratch project to your Pod",
          },
        ],
      },
    ],
  },
  {
    when: "December 2026",
    title: "Haiku Pad goes public",
    summary:
      "A second, much smaller app on the same packages, to show they aren't tied to Scratch: write a haiku and save it to your Pod.",
    releases: [
      {
        date: "7 December 2026",
        post: "/blog/2026-12-07-haiku-pad-v0-1-0/",
        releases: [
          {
            lane: "haiku-pad",
            name: "Haiku Pad v0.1.0",
            note: "Live at haiku-pad.viboko.dev: write a haiku and save it to your Pod",
          },
        ],
      },
    ],
  },
  {
    when: "December 2026",
    title: "Many works in the apps",
    summary:
      "Each app keeps more than one work. Open one from your Pod, or start a new one, rather than replacing the last.",
    releases: [
      {
        lane: "browser",
        name: "browser v0.2.0",
        note: "List an app's works, open one, or start a new one",
      },
      {
        lane: "haiku-pad",
        name: "Haiku Pad v0.2.0",
        note: "More than one haiku, with the list beside the editor",
      },
      {
        lane: "scratch-editor",
        name: "scratch-editor v15.3.0-satchel.2",
        note: "A hook for an app's own items in the File menu",
      },
      {
        lane: "solid-blocks",
        name: "Solid Blocks v0.2.0",
        note: "File › Open from your Pod, and New starts a new project",
      },
    ],
  },
  {
    when: "January 2027",
    title: "A haiku from the Pod",
    summary:
      "A sprite in Solid Blocks says a haiku written in Haiku Pad, read straight from the child's Pod. Neither app knows the other exists: they meet through the Pod.",
    releases: [
      {
        lane: "browser",
        name: "browser v0.3.0",
        note: "Find works of a kind from any app, and read them",
      },
      {
        lane: "save-button",
        name: "save button v0.2.0",
        note: "Another control, such as a block, can open its panel",
      },
      {
        lane: "scratch-editor",
        name: "scratch-editor v15.3.0-satchel.3",
        note: "A hook for an extension that runs in the page, with the app's session",
      },
      {
        lane: "solid-blocks",
        name: "Solid Blocks v0.3.0",
        note: "Solid blocks: a sprite says a random haiku from your Pod",
      },
    ],
  },
  {
    when: "January 2027",
    title: "Naming a guardian",
    summary:
      "The child names their guardian, who's invited by the agent and confirms in the dashboard. Both get a first release here, before sharing depends on them.",
    releases: [
      {
        lane: "vocabulary",
        name: "vocabulary v0.2.0",
        note: "The first consent terms: a child names their guardian, who confirms",
      },
      {
        lane: "core",
        name: "core v0.2.0",
        note: "Writes who the guardian and the agent are, and sends inbox notes",
      },
      {
        lane: "browser",
        name: "browser v0.4.0",
        note: "Name a guardian from the app",
      },
      {
        lane: "agent",
        name: "agent v0.1.0",
        note: "A new service that invites the guardian",
      },
      {
        lane: "dashboard",
        name: "dashboard v0.1.0",
        note: "A new package and app: the guardian signs in and confirms",
      },
      {
        lane: "solid-blocks",
        name: "Solid Blocks v0.4.0",
        note: "A Share button, which first asks the child to name their guardian",
      },
    ],
  },
  {
    when: "February 2027",
    title: "Sharing, with a guardian's say-so",
    summary:
      "The child asks to share a project with their Code Club, the guardian approves, and the club opens it straight from the child's Pod.",
    releases: [
      {
        lane: "vocabulary",
        name: "vocabulary v0.3.0",
        note: "Share requests, decisions, and entries in the log",
      },
      {
        lane: "core",
        name: "core v0.3.0",
        note: "One rule decides a share: the child and the guardian both say yes",
      },
      {
        lane: "browser",
        name: "browser v0.5.0",
        note: "Ask to share a work with someone",
      },
      {
        lane: "agent",
        name: "agent v0.2.0",
        note: "With both yeses, gives read access and tells the recipient",
      },
      {
        lane: "dashboard",
        name: "dashboard v0.2.0",
        note: "The guardian approves or declines each share",
      },
      {
        lane: "solid-blocks",
        name: "Solid Blocks v0.5.0",
        note: "Share asks who with, and shows whether it's waiting or done",
      },
      {
        lane: "scratch-editor",
        name: "scratch-editor v15.3.0-satchel.4",
        note: "Only if needed: open a project without offering to save it",
      },
      {
        lane: "solid-blocks",
        name: "Solid Blocks v0.6.0",
        note: "The Code Club opens a shared project straight from the child's Pod",
      },
    ],
  },
  {
    when: "February 2027",
    title: "Revoking",
    summary:
      "Either the child or the guardian stops a share, without asking the other, and everyone involved is told.",
    releases: [
      {
        lane: "vocabulary",
        name: "vocabulary v0.4.0",
        note: "A revocation, and who made it",
      },
      {
        lane: "core",
        name: "core v0.4.0",
        note: "One side stopping a share is enough",
      },
      {
        lane: "agent",
        name: "agent v0.3.0",
        note: "Removes the access, and tells everyone involved",
      },
      {
        lane: "dashboard",
        name: "dashboard v0.3.0",
        note: "Stop sharing, for the guardian, and for the child too",
      },
    ],
  },
  {
    when: "March 2027",
    title: "Every work, in the dashboard",
    summary:
      "The dashboard lists everything a child has made, from any app, with who can see each. Haiku Pad gets a Share button too, so the dashboard shows more than one kind of work.",
    releases: [
      {
        lane: "haiku-pad",
        name: "Haiku Pad v0.3.0",
        note: "A Share button, as Solid Blocks has, so haiku reach the dashboard too",
      },
      {
        lane: "core",
        name: "core v0.5.0",
        note: "Finds every work in a child's Pod, from any app, and who it's shared with",
      },
      {
        lane: "dashboard",
        name: "dashboard v0.4.0",
        note: "Everything a child has made, in one place, with who can see each",
      },
    ],
  },
];
