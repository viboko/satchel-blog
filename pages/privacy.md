---
layout: page
title: Privacy
description: >-
  What Solid Blocks and this website do with information about you: what
  stays in your browser, what goes to your Solid Pod, and what's counted.
permalink: /privacy/
---

**Version 1, [date published].** There's also [a shorter version for
children](/privacy/children/).

This notice covers [Solid Blocks](https://solid-blocks.viboko.dev), the block
coding editor that saves to your own Solid Pod, and this website,
`satchel.viboko.dev`.

## The short version

- **Your projects are yours.** Solid Blocks keeps them in your browser, and
  in your Solid Pod once you connect one. They never come to me.
- **Solid Blocks counts what works, not who you are.** It counts page loads,
  and whether saving and connecting a Pod worked, with no cookies and nothing
  that identifies you. If your browser asks not to be tracked, it counts
  nothing.
- **Other services see your IP address** when your browser talks to them:
  GitHub, which hosts the site, Umami, which does the counting, your Solid
  provider, and Scratch's servers for parts of the editor.

## Who's responsible

Solid Blocks and this website are made by Matthew Hasler, as viboko
[check the legal form, and say it here]. I'm the controller of the personal
data described here, which means I decide what's collected and why, and I'm
responsible for it. To ask anything about this notice, or to use your
rights, use the [contact page](/contact/) [or email: add an address].

## Your projects

When you save in Solid Blocks without a Pod connected, your project is kept
in your browser, in its own storage on your device. When you connect a Solid
Pod, your project is saved there instead, along with a small description of
it, such as its title and when it was saved, so that other apps can find it.

Your projects never come to me, or to any server of mine: there isn't one.
Solid Blocks is a page that runs in your browser, and it talks to your Pod
directly. Who can see your Pod is up to you and your Pod provider.

## What Solid Blocks keeps in your browser

Solid Blocks keeps these on your device, and only to do what you asked it to:

- the project you're working on, so it's still there when you come back;
- which Pod is connected, by its WebID, so you don't have to connect it again;
- a note while you're logging in, so the app knows where it was when you come
  back from your provider;
- your login, kept by the library Solid Blocks uses to log in.

None of it is used to track you, and none of it is sent to me. Disconnecting
your Pod forgets the WebID, the login and the project in that browser. These
are needed for the app to work, so they don't need your consent under the
UK's rules on device storage (PECR). There are no cookies.

## Connecting a Pod

When you connect a Pod, you log in at your own Solid provider, not at Solid
Blocks. Your provider sees that Solid Blocks asked to save to your Pod, and
may show you its name when it asks you to allow it. What your provider does with your information is in its
own privacy notice.

## What Solid Blocks counts

Solid Blocks counts how it's used, so that I can find out when saving fails
and fix it. Solid Blocks keeps no copy of anyone's work, so this is the only
way to know whether it's working. [What Solid Blocks counts, and
why](/blog/[post-address]/) explains it in full.

It sends these to [Umami](https://umami.is), a privacy-focused analytics
service:

- **A page view** each time the page loads, with its path only, the browser's
  language, the screen size, and which website you came from, as the site's
  address only.
- **When a save, connecting a Pod or disconnecting one finishes**, whether it
  worked, and if not, a short code for what went wrong, such as
  `pod-write-refused`.

**Never sent:** your WebID, your Pod's address, your project's title or
anything in it, error messages, or anything stored on your device.

Like any request, these carry your IP address and a description of your
browser. Umami uses them to work out your browser, device type and country,
and to tell visits apart with a code that changes over time, so it can't
follow anyone from one month to the next. Umami doesn't keep your IP address
[check in Umami's data processing agreement].

- **Lawful basis:** legitimate interests: knowing whether Solid Blocks works,
  so that failures can be fixed. I've weighed this against your interests,
  especially as many people using Solid Blocks are children, and kept it to
  the least that answers the question.
- **Where it's kept:** Umami keeps it in the EU, under a data processing
  agreement with me.
- **How long:** six months, then Umami deletes it [check]. I keep monthly
  totals, which aren't about anyone.
- **To stop being counted:** turn on Global Privacy Control or Do Not Track
  in your browser, and Solid Blocks sends nothing at all. Some browsers, such
  as Brave, do this already. Ad blockers often block it too.

## Hosting

Solid Blocks and this website are hosted on GitHub Pages. GitHub receives
your IP address when your browser loads a page, to send it to you and to
keep the service secure, and may keep it in its logs. See
[GitHub's privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)
[check what GitHub says about Pages visitors].

## Scratch's servers

Solid Blocks is built on Scratch's editor, made by the Scratch Foundation, and
parts of the editor talk to Scratch's servers directly, which sends them your
IP address:

- the libraries of sprites, backdrops and sounds load their pictures and
  sounds from Scratch's servers;
- the **Translate** and **Text to Speech** extensions, if you add them to a
  project, send the words in those blocks to Scratch's services to translate
  them or say them aloud.

[Check this list against the app's network requests before publishing.]
Your projects themselves are never sent to Scratch. See the [Scratch
Foundation's privacy policy](https://scratch.mit.edu/privacy_policy/).
Solid Blocks isn't affiliated with the Scratch Foundation.

## This website

This website counts page views with
[GoatCounter](https://www.goatcounter.com), which sets no cookies and doesn't
identify you [check GoatCounter's details: where it keeps data, for how long].
If you send a message with the [contact form](/contact/), what you type is
sent through [Formspree](https://formspree.io) to me, and I keep it only as
long as I need to reply.

## Your rights

Under UK data protection law you can ask to see the personal data I hold
about you, to correct it, to delete it, to limit how it's used, and to object
to it being used. For the counting, nothing identifies you, so I can't find
your part of it to show or delete: the way to object is to turn on Global
Privacy Control or Do Not Track, as above.

If you're unhappy with how your data is handled, please [tell
me](/contact/) first. You can also complain to the Information Commission,
the UK's data protection regulator, at [ico.org.uk](https://ico.org.uk/make-a-complaint/)
or on 0303 123 1113 [check: the ICO became the Information Commission on 30
September 2026; check its current address and number].

## Changes

If this notice changes, the new version gets a new number and date here, and
anything significant is said on the [blog](/blog/) first.
