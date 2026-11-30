---
title: Solid Blocks v0.1.0
description: >-
  Satchel's first public release is out: Solid Blocks, a block-based coding
  editor that saves a child's projects to their own Solid Pod, live
  for anyone to try, and the libraries it's built on, on npm.
image: /assets/images/2026-11-30-solid-blocks-saved.webp
image_alt: >-
  Solid Blocks with a hippo project open, just after saving it: the Save
  button shows a tick, beside the icon that says saves go to the Pod.
---

Satchel's first public release is out. You can try
[Solid Blocks](https://solid-blocks.viboko.dev/){:target="_blank" rel="noopener"},
a block-based coding editor that saves a child's projects to their own
[Solid](https://solidproject.org/){:target="_blank" rel="noopener"} Pod,
and all the code is on GitHub for anyone to read, run or build on.

Here it is, saving a project to a brand new Pod, then finding it again
with a different Solid app:

<!-- markdownlint-disable MD033 -->

{% assign demo_video = '/assets/videos/solid-blocks-v0.1.0-save-to-pod.mp4' | versioned_url %}
<figure class="video">
  <video controls preload="metadata" width="1280" height="800"
         poster="{{ '/assets/videos/solid-blocks-v0.1.0-save-to-pod-poster.webp' | versioned_url }}">
    <source src="{{ demo_video }}" type="video/mp4">
    <track kind="captions" srclang="en" label="English"
           src="{{ '/assets/videos/solid-blocks-v0.1.0-save-to-pod.vtt' | versioned_url }}">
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

Six parts, each released and versioned on its own. First, the app itself:

<!-- markdownlint-disable MD033 -->

<ul class="vreleases">{% include release-part.html name="solid-blocks" %}</ul>

Then the libraries it's built on, which do the Solid work. They know nothing
about Scratch, so any app that saves a child's work can use them:

{% include release-group.html name="Solid Accord" level=3 %}

And the fork of Scratch's editor that Solid Blocks embeds. Its version is
Scratch's own, 15.3.0, with a counter on the end:

<ul class="vreleases">{% include release-part.html name="scratch-editor" %}</ul>

<!-- markdownlint-enable MD033 -->

The [Releases](/releases/) page lists every part, with its latest version
and links to its code, its docs and its package.

## What it doesn't do yet

- **More than one project.** Each save replaces the last, and there's no
  way yet to open a project from your Pod. That's the next release.
- **Sharing.** Version 0.1 is about the child's work being theirs, in their
  own Pod. Deciding who else may see it, together with their guardian, is
  what Satchel is for, and it needs a dashboard and an agent that are still
  to come.

Read more about where it's heading in [What is Satchel?](/what-is-satchel/)

## Coming up

Over the next few days I'll post about how it all works and why it's built
the way it is: the architecture, the licences and the Contributor Licence
Agreement, following Scratch's trademark guidelines, the hooks in the
editor, the vocabulary, the Save button's design, a second, much smaller
app built on Solid Accord, and much more!

If you try Solid Blocks, I'd love to hear how it went, through the
[contact form](/contact/).
