---
title: Architecture overview
description: >-
  How the code behind Solid Blocks is split between three repositories, and
  what each one does.
image: /assets/images/diagrams/architecture.png
image_alt: >-
  The architecture diagram: Solid Blocks at the top, using the scratch-editor
  fork and Solid Accord's packages, with Scratch's and Inrupt's code along
  the bottom.
---

Yesterday's release of [Solid Blocks](/blog/2026-11-30-solid-blocks-v0-1-0/)
came in six components, from three repositories. This diagram explains how they
fit together:

<!-- The diagram is inline svg, drawn by `just diagrams` from _diagrams/. -->
<!-- markdownlint-disable MD033 -->
<figure class="graphviz-diagram" aria-labelledby="architecture-caption">
{% include diagrams/architecture.svg %}
<figcaption id="architecture-caption" class="sr-only">How the repositories and packages depend on each other. An arrow means "uses". The app, in viboko/solid-blocks, uses scratch-gui, in viboko/scratch-editor, which is forked from scratchfoundation/scratch-editor. The app also uses three of Solid Accord's packages, in viboko/solid-accord: @viboko/solid-save-button, @viboko/solid-accord-browser and @viboko/solid-accord-core. @viboko/solid-accord-browser uses @viboko/solid-accord-core, @viboko/solid-accord-vocabulary, and two of Inrupt's packages: @inrupt/solid-client and @inrupt/solid-client-authn-browser. Scratch's and Inrupt's code is set apart along the bottom, as other people's. Each package links to its page on npm. Solid Blocks', Solid Accord's and the fork's boxes link to their sections below, and Scratch's repository to its code on GitHub.</figcaption>
</figure>
<!-- markdownlint-enable MD033 -->

## Solid Blocks ([viboko/solid-blocks](https://github.com/viboko/solid-blocks){:target="_blank" rel="noopener"}) {#solid-blocks}

{% include logo.html src="/assets/images/solid-blocks-icon.svg" alt="The Solid Blocks icon: three purple and gold cubes, the top one dropping in" height="120" %}

Solid Blocks is the app children use: a block-based coding editor that
saves to their own Pod. It doesn't change the editor. It embeds it, the way
the Scratch website does, and plugs in its own saving, its Save button, and
its own name and look.

All the Solid work goes through Solid Accord's packages, so the app itself
is small: it connects the editor to the browser client, and puts the Save
button in the menu bar.

Its end-to-end tests live here too. They drive the app in a real browser,
against a Solid server of their own, and check that what it saves in the
Pod is what the vocabulary says it should be. They test the whole journey
of a child saving a project, which starts in the app, so they belong with
it.

## Solid Accord ([viboko/solid-accord](https://github.com/viboko/solid-accord){:target="_blank" rel="noopener"}) {#solid-accord}

{% include logo.html src="/assets/images/solid-accord-icon.svg" alt="The Solid Accord icon: two hexagon rings, linked" height="120" %}

Solid Accord holds the libraries that do the Solid work. Nothing in it
knows about Scratch, so any app that saves a child's work can use them,
whether it's for art, music or writing. It has four packages so far:

- **[solid-accord-browser](https://www.npmjs.com/package/@viboko/solid-accord-browser){:target="_blank" rel="noopener"}**
  is what an app uses from a web page: logging in to the child's Solid
  provider, keeping their work safe in the browser until a Pod is connected,
  and saving it to the Pod, in a folder the app can find again.
- **[solid-save-button](https://www.npmjs.com/package/@viboko/solid-save-button){:target="_blank" rel="noopener"}**
  is the Save button, which always shows where a save is going: this browser,
  or the Pod. It knows nothing about the other packages, so any Solid app can
  use it.
- **[solid-accord-core](https://www.npmjs.com/package/@viboko/solid-accord-core){:target="_blank" rel="noopener"}**
  is the component that doesn't need a browser. For now, that's an app's Client ID
  Document, which tells a Solid provider who the app is when a child logs in,
  and the Vite plugin that serves it and builds it into the app. More moves
  into it once something outside the browser, such as the agent, needs it.
- **[solid-accord-vocabulary](https://www.npmjs.com/package/@viboko/solid-accord-vocabulary){:target="_blank" rel="noopener"}**
  describes what a saved work looks like in the Pod, and checks that a work's
  description meets it. The apps' end-to-end tests use it to check what
  they've saved.

Two more components are to come, and are why the repository is called Solid
Accord: the **dashboard**, where a child and their guardian decide together
who may see a piece of work, and the **agent**, the small service that
carries out what they've agreed in the Pod. They'll live here too, since
they aren't about Scratch either.

Only the browser client uses Inrupt's Solid libraries:
[solid-client](https://github.com/inrupt/solid-client-js){:target="_blank" rel="noopener"}
to read and write the Pod, and
[solid-client-authn-browser](https://github.com/inrupt/solid-client-authn-js){:target="_blank" rel="noopener"}
to log in. An app reaches Solid only through Solid Accord.

## scratch-editor fork ([viboko/scratch-editor](https://github.com/viboko/scratch-editor){:target="_blank" rel="noopener"}) {#scratch-editor-fork}

It's a fork of
[scratchfoundation/scratch-editor](https://github.com/scratchfoundation/scratch-editor){:target="_blank" rel="noopener"},
the repository behind Scratch's editor. It holds several packages:
`scratch-gui`, the editor's interface, and others such as `scratch-vm`,
which runs projects, `scratch-render`, which draws the stage, and
`scratch-paint`, the costume editor. Solid Blocks uses `scratch-gui`'s
standalone bundle, which has the others built in.

The changes are only a few general-purpose hooks: places where an app that
embeds the editor can bring its own behaviour. Most are in `scratch-gui`,
and one, which lets the app set the editor's colours, reaches into
`scratch-paint` too.

The fork knows nothing about Solid. Keeping it small makes it easy to
bring in Scratch's own changes, and every hook will be offered back to
Scratch. The hooks will get a post of their own.
