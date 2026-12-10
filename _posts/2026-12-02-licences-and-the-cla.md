---
title: "Satchel's licences and the CLA"
description: >-
  Which licence each component of Satchel uses and why, what signing the
  Contributor Licence Agreement means if you contribute, and what it means
  for the project's future.
image: /assets/images/2026-12-02-contributor.png
image_alt: >-
  The contributor icon: a person with a plus sign beside them.
---

The Satchel project uses more than one licence on purpose, and it asks
anyone who contributes to sign a Contributor Licence Agreement (CLA).

## Which licence each component uses, and why

<!-- A cell lists its components or licences one per line, which needs html. -->
<!-- markdownlint-disable MD033 -->
<table class="licence-table">
  <thead>
    <tr><th>Component</th><th>Licence</th></tr>
  </thead>
  <tbody>
    <tr>
      <td>
        <ul>
          <li><a href="https://www.npmjs.com/package/@viboko/solid-accord-core" target="_blank" rel="noopener"><code>@viboko/solid-accord-core</code></a></li>
          <li><a href="https://www.npmjs.com/package/@viboko/solid-accord-browser" target="_blank" rel="noopener"><code>@viboko/solid-accord-browser</code></a></li>
          <li><a href="https://www.npmjs.com/package/@viboko/solid-save-button" target="_blank" rel="noopener"><code>@viboko/solid-save-button</code></a></li>
        </ul>
      </td>
      <td><a href="https://opensource.org/license/mit" target="_blank" rel="noopener">MIT</a></td>
    </tr>
    <tr>
      <td><a href="https://www.npmjs.com/package/@viboko/solid-accord-vocabulary" target="_blank" rel="noopener"><code>@viboko/solid-accord-vocabulary</code></a></td>
      <td>
        <ul>
          <li><a href="https://opensource.org/license/mit" target="_blank" rel="noopener">MIT</a> for the code</li>
          <li><a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> for the vocabulary and its shapes</li>
        </ul>
      </td>
    </tr>
    <tr>
      <td><a href="https://github.com/viboko/solid-blocks" target="_blank" rel="noopener"><code>viboko/solid-blocks</code></a>, the app</td>
      <td><a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener">AGPL-3.0</a></td>
    </tr>
    <tr>
      <td><a href="https://github.com/viboko/scratch-editor" target="_blank" rel="noopener"><code>viboko/scratch-editor</code></a>, the fork of Scratch’s editor</td>
      <td><a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener">AGPL-3.0</a></td>
    </tr>
    <tr>
      <td>
        <ul>
          <li>Dashboard (planned)</li>
          <li>Agent (planned)</li>
        </ul>
      </td>
      <td><a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener">AGPL-3.0</a></td>
    </tr>
    <tr>
      <td>Documentation</td>
      <td><a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></td>
    </tr>
  </tbody>
</table>
<!-- markdownlint-enable MD033 -->

**The libraries are MIT** because other apps are meant to build them in.
Solid Accord is how any app, not only mine, can save a child's work to their
own Pod. A permissive licence means a publisher can use it without changing
how they license their own app, and the more apps that do, the better for
users.

**The editor and the app are AGPL-3.0** because they have to be. Scratch's
editor is AGPL-3.0, so my fork of it is too, and Solid Blocks is built
together with the editor into one program, so the app as a whole comes under
the same licence.

**The dashboard and the agent are AGPL-3.0** by choice. They're the components
that carry out a family's decisions about who can see a child's work, and
they run as services, on a server, rather than being installed. Under a
permissive licence, anyone could change them and run their version as a
closed service, and families would have to trust code no one can inspect.
The AGPL says that anyone who runs a changed version for other people has to
offer them the source code. For software that handles children's consent,
being able to check what it does matters.

**The vocabulary and the documentation are CC BY 4.0**, because they aren't
software. Anyone can reuse and adapt them, as long as they give credit.

<!-- The two callouts are html, with markdown inside them. -->
<!-- markdownlint-disable MD033 -->
<div class="post-callouts">
<section class="post-callout" markdown="1">
<div class="post-callout__icon">{% include icons/contributor.svg %}</div>

## What it means for you, as a contributor

Before your first pull request to one of Satchel's repositories is merged, a
bot asks you to read the [Contributor Licence Agreement](/cla/v1/) and, if
you agree, to sign it by posting a comment. You do this once in each
repository.

In short:

- **You keep the copyright** in what you contribute. You can use your own
  work however you like.
- **You give me permission** to use, change and distribute it, and to offer
  it under other licences as well as the repository's own.
- **You confirm it's yours to give**: that you wrote it, or have the right to
  submit it, and that your employer doesn't object if they have a claim on
  it.
- **You give a patent licence** for any patent of yours that your
  contribution would infringe, so that no one using Satchel can be sued over
  it.

If you're under 18, a parent or guardian needs to read it and agree with you.

</section>
<section class="post-callout" markdown="1">
<div class="post-callout__icon"><img src="{{ '/assets/images/satchel-logo.svg' | relative_url }}" alt=""></div>

## What it means for the future of Satchel

Without a CLA, each contributor would own their part, under the repository's
licence and nothing else. Changing how the project is licensed, even in a
small way, would then need every one of them to agree, which in practice
means it couldn't be done.

The CLA keeps two possibilities open:

- **Dual licensing.** Satchel could, for example, offer the agent under the
  AGPL to everyone, and under a paid licence to an organisation that can't
  accept the AGPL's terms. That's one way a project like this could pay for
  itself, and keep being maintained, without making the free version worse.
- **Moving to an organisation.** Satchel is maintained by one person: me.
  If an organisation ever takes it on, the agreement can be transferred to
  it, so the project doesn't depend on one person's circumstances.

</section>
</div>
<!-- markdownlint-enable MD033 -->

## Questions you might have

### What if I don't want to sign the CLA?

That's fine, and there are no hard feelings. I just can't merge your pull
request. You can still open issues, take part in discussions, and point out
a fix for someone else to make. And the code is yours to use under its
licence, whether you sign or not.

### Can I fork the repositories?

Yes. Every repository is open source, so you can fork it, change it, and
publish your version, under the same licence as the original. A fork doesn't
need the CLA: that's only for contributions to my repositories.

### Can I use Solid Accord in an app that isn't open source?

Yes. The libraries are MIT, so all you need to do is keep the copyright
notice and licence text. Your app can be under any licence you like.

### Can I run my own copy of the dashboard or the agent?

Yes. If you change them and let other people use your version, the AGPL
means you have to offer those people your source code too. If you run them
unchanged, or only for yourself, it asks nothing more.

### Why does Solid Blocks have to be AGPL-3.0?

Because it's built into one program with Scratch's editor, which is
AGPL-3.0. Licensing the app's own files under MIT wouldn't change the
licence of the app as it's actually deployed.

### Do I need to sign the CLA to open an issue?

No. The bot only asks on pull requests. If you suggest code in an issue,
though, and you'd like it used, signing makes that straightforward.

### Why a CLA, and not a DCO?

A Developer Certificate of Origin is a lighter alternative: each commit says
the contributor has the right to submit it. It's what the Linux kernel uses.
But under a DCO each contributor keeps sole control of their part's
licensing, which rules out dual licensing. I expect few outside
contributions, so a one-off agreement asks little of the people who do
contribute.

### What about the fork of Scratch's editor?

The CLA covers what you contribute to my fork. Anything you contribute to
Scratch's own repositories comes under the Scratch Foundation's terms, which
also include a CLA. If a change made in the fork would be useful upstream,
the CLA lets me offer it to the Scratch Foundation.

### Is this unusual?

No. Many open source projects ask for a CLA, especially where one
organisation offers more than one licence. Scratch does too: anyone
contributing to Scratch's own repositories signs the [Scratch Foundation's
CLA](https://github.com/scratchfoundation/scratch-agreements/blob/main/CLA.md){:target="_blank" rel="noopener"},
asked for by the same kind of bot.

### Where can I ask about something that isn't covered here?

Get in touch through the [contact page](https://satchel.viboko.dev/contact/).
