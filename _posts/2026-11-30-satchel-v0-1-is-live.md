---
title: Satchel v0.1 is live
description: >-
  The first public version of Satchel is out: Solid Blocks, a block-based
  coding editor that saves a child's projects to their own Solid Pod, live
  for anyone to try, and the libraries it's built on, on npm.
image: /assets/images/2026-11-30-solid-blocks-saved.webp
image_alt: >-
  Solid Blocks with a hippo project open, just after saving it: the Save
  button shows a tick, beside the icon that says saves go to the Pod.
---

Satchel's first public version is out. You can try
[Solid Blocks](https://solid-blocks.viboko.dev/){:target="_blank" rel="noopener"},
a block-based coding editor that saves a child's projects to their own
[Solid](https://solidproject.org/){:target="_blank" rel="noopener"} Pod,
and all the code is on GitHub for anyone to read, run or build on.

Here it is, saving a project to a brand new Pod, then finding it again
with a different Solid app:

<!-- markdownlint-disable MD033 -->

{% assign demo_video = '/assets/videos/2026-11-30-solid-blocks-demo.mp4' | versioned_url %}
<figure class="video">
  <video controls preload="metadata" width="1280" height="800"
         poster="{{ '/assets/videos/2026-11-30-solid-blocks-demo-poster.webp' | versioned_url }}">
    <source src="{{ demo_video }}" type="video/mp4">
    <track kind="captions" srclang="en" label="English"
           src="{{ '/assets/videos/2026-11-30-solid-blocks-demo.vtt' | versioned_url }}">
  </video>
  <figcaption>
    <span>
      Saving a project to a Solid Pod with Solid Blocks v0.1.0, finding it
      with a different Solid app, and looking inside it.
    </span>
    <a class="video__download" href="{{ demo_video }}" download
       aria-label="Download the video" title="Download the video">
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"
           fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
           stroke-linejoin="round">
        <path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>
      </svg>
    </a>
  </figcaption>
</figure>

<!-- markdownlint-enable MD033 -->

## What Solid Blocks does

Solid Blocks is built on Scratch's open-source editor, so anyone who has
used Scratch will feel at home in it. It isn't affiliated with Scratch or
the Scratch Foundation.

- **It saves in the browser to begin with**, so nothing is lost before a
  Pod is connected.
- **Connecting a Pod takes only a WebID.** Solid Blocks sends you to your
  own Solid provider to log in and agree that it may save there, then
  brings you straight back to your project.
- **From then on, every save goes to the Pod.** The Save button always
  shows where saves go: this browser, or the Pod.
- **The project is yours, in a form any app can read.** Each one gets a
  folder of its own in the Pod, holding the project as an ordinary `.sb3`
  file, and a small file that describes it, so other Solid apps can find it.
- **Nothing goes to a server of mine.** The project goes straight from the
  browser to the Pod.

## A very first version

This is version 0.1, and it's deliberately small. It does one thing, saving
a child's project to their own Pod, and tries to do it well. Everything
else comes in later releases, one small step at a time, and anything may
change before 1.0.

## What's released

Six parts, each released and versioned on its own:

- **[Solid Blocks](https://solid-blocks.viboko.dev/){:target="_blank" rel="noopener"} v0.1.0**,
  the app itself. Its code is at
  [viboko/solid-blocks](https://github.com/viboko/solid-blocks){:target="_blank" rel="noopener"}.
- **[Solid Accord](https://solid-accord.viboko.dev/){:target="_blank" rel="noopener"}**,
  the libraries that do the Solid work, at
  [viboko/solid-accord](https://github.com/viboko/solid-accord){:target="_blank" rel="noopener"}.
  They know nothing about Scratch, so any app that saves a child's work can
  use them. Four packages, all on npm:
  - [`@viboko/solid-accord-core`](https://www.npmjs.com/package/@viboko/solid-accord-core){:target="_blank" rel="noopener"}
    0.1.0: an app's Client ID Document, which tells a Solid provider who
    the app is, and the Vite plugin that serves it.
  - [`@viboko/solid-accord-browser`](https://www.npmjs.com/package/@viboko/solid-accord-browser){:target="_blank" rel="noopener"}
    0.1.0: everything an app does with a child's Pod, from a web page:
    logging in, keeping the work safe while the page goes to log in, and
    saving it.
  - [`@viboko/solid-save-button`](https://www.npmjs.com/package/@viboko/solid-save-button){:target="_blank" rel="noopener"}
    0.1.0: the Save button, for any app to use, which you can
    [try in its playground](https://solid-accord.viboko.dev/solid-save-button/){:target="_blank" rel="noopener"}.
  - [`@viboko/solid-accord-vocabulary`](https://www.npmjs.com/package/@viboko/solid-accord-vocabulary){:target="_blank" rel="noopener"}
    0.1.0: what the little file describing a work says, so that any app can
    read it, with a
    [page that explains it](https://solid-accord.viboko.dev/vocabulary/){:target="_blank" rel="noopener"}.
- **[scratch-editor](https://github.com/viboko/scratch-editor){:target="_blank" rel="noopener"}
  v15.3.0-satchel.1**, a fork of Scratch's editor with a few small, generic
  hooks that let an app like Solid Blocks embed it. Its version is
  Scratch's own, 15.3.0, with a counter on the end.

The [Releases](/releases/) page lists every part, with its latest version
and links to its code, its docs and its package.

## What it doesn't do yet

- **Sharing.** Version 0.1 is about the child's work being theirs, in their
  own Pod. Deciding who else may see it, together with their guardian, is
  what Satchel is for, and it needs a dashboard and an agent that are still
  to come.
- **More than one project.** Each save replaces the last, and there's no
  way yet to open a project from your Pod. That's the next release.
- **Using your work in another app.** Any Solid app can already find your
  project in your Pod, but no app yet does anything with it. Later, a block
  in Solid Blocks will be able to read a haiku that another app saved.
- **Taking access back**, once sharing exists, by either the child or the
  guardian.
- **Other languages, everywhere.** The editor itself follows the language
  you choose, but Solid Blocks' own words, such as the Save button and its
  panel, are only in English for now.

## Coming up

Over the next few days I'll post about how it all works and why it's built
the way it is: the architecture, the licences and the Contributor Licence
Agreement, following Scratch's trademark guidelines, the hooks in the
editor, the vocabulary, the Save button's design, a second, much smaller
app built on Solid Accord, and much more!

If you try Solid Blocks, I'd love to hear how it went, through the
[contact form](/contact/).
