---
title: A Save button for Solid apps
description: >-
  Apps built on Solid Accord keep their own look, but saving to a Pod should
  feel familiar in all of them. solid-save-button is a first attempt at a
  common design language for that.
image: /assets/images/2026-12-09/solid-blocks.webp
image_alt: >-
  The Save button in Solid Blocks' menu bar, with its panel open below it,
  saying work is being saved in this browser only, and offering to connect a
  Pod.
---

[Solid Blocks](/blog/2026-11-30-solid-blocks-v0-1-0/) and
[Haiku Pad](/blog/2026-12-07-haiku-pad-v0-1-0/) look nothing like each other,
but they share a Save button. It's a package of its own,
[`@viboko/solid-save-button`](https://www.npmjs.com/package/@viboko/solid-save-button){:target="_blank" rel="noopener"},
and you can try it in
[the playground](https://solid-accord.viboko.dev/solid-save-button/){:target="_blank" rel="noopener"},
without needing a Pod.

## Different apps, one familiar button

Part of the aim with Solid Accord is to let different apps use a shared
framework while keeping their own interface. A coding editor and a haiku
pad shouldn't have to look alike because they save in the same way.

For the person using them, though, some consistency helps. Every app that saves
to a Pod has to answer the same questions. Is my work saved? Where did it go?
How do I connect my Pod? If each app answers in its own way, a child has to
learn it again each time. If they answer in a similar way, what's learnt in one
app carries over to the next.

solid-save-button is a first attempt at a common design language for this: the
same shape, icons and words, in each app's own colours and font. Here it is in
Solid Blocks, then in Haiku Pad:

<!-- markdownlint-disable MD033 -->
<div class="side-by-side">
<figure class="app-shot">
  <img src="{{ '/assets/images/2026-12-09/solid-blocks.webp' | relative_url }}" width="616" height="493" alt="Solid Blocks, with the Save button as a pale pill in its deep plum menu bar. Its panel is open below it, in the same plum, headed Saving in this browser only, with a Connect my Pod button.">
  <figcaption>The Save button in Solid Blocks, in the editor’s menu bar.</figcaption>
</figure>
<figure class="app-shot">
  <img src="{{ '/assets/images/2026-12-09/haiku-pad.webp' | relative_url }}" width="616" height="493" alt="Haiku Pad, with the Save button as an outlined box under a haiku, its right half cream. Its panel is open below it, in white and a rounded font, with the same heading and the same Connect my Pod button.">
  <figcaption>The Save button in Haiku Pad, under the haiku.</figcaption>
</figure>
</div>
<!-- markdownlint-enable MD033 -->

The differences are all CSS custom properties, which each app sets for itself.
Haiku Pad sets two: its font, and the cream. Solid Blocks sets many more, to fit
the button into the editor's menu bar.

## The states

It's a split button. The left half saves, and its icon says how the last save
went. The right half says where saves go, with a laptop for this browser or
Solid's logo for a Pod, and opens a panel to connect a Pod or disconnect it.

<!-- markdownlint-disable MD033 -->
<table class="button-states" aria-label="The button's states while saving">
<thead>
<tr><td></td><th scope="col">In this browser</th><th scope="col">To a Pod</th></tr>
</thead>
<tbody>
<tr>
<th scope="row">Nothing saved yet, or changed since the last save</th>
<td><img src="{{ '/assets/images/2026-12-09/state-browser-none.webp' | relative_url }}" width="164" height="48" alt="A folder beside Save, and a laptop on the right half"></td>
<td><img src="{{ '/assets/images/2026-12-09/state-pod-none.webp' | relative_url }}" width="164" height="48" alt="A folder beside Save, and Solid's logo on the right half"></td>
</tr>
<tr>
<th scope="row">Saving</th>
<td><img src="{{ '/assets/images/2026-12-09/state-browser-saving.webp' | relative_url }}" width="164" height="48" alt="A spinner beside Save, and a laptop on the right half"></td>
<td><img src="{{ '/assets/images/2026-12-09/state-pod-saving.webp' | relative_url }}" width="164" height="48" alt="A spinner beside Save, and Solid's logo on the right half"></td>
</tr>
<tr>
<th scope="row">Saved</th>
<td><img src="{{ '/assets/images/2026-12-09/state-browser-saved.webp' | relative_url }}" width="164" height="48" alt="A tick beside Save, and a laptop on the right half"></td>
<td><img src="{{ '/assets/images/2026-12-09/state-pod-saved.webp' | relative_url }}" width="164" height="48" alt="A tick beside Save, and Solid's logo on the right half"></td>
</tr>
<tr>
<th scope="row">The save failed</th>
<td><img src="{{ '/assets/images/2026-12-09/state-browser-failed.webp' | relative_url }}" width="164" height="48" alt="An alert beside Save, and a laptop with a dot on it on the right half, in red"></td>
<td><img src="{{ '/assets/images/2026-12-09/state-pod-failed.webp' | relative_url }}" width="164" height="48" alt="An alert beside Save, and Solid's logo with a dot on it on the right half, in red"></td>
</tr>
</tbody>
</table>
<!-- markdownlint-enable MD033 -->

The panel follows along. Without a Pod, it says work stays on this computer, and
offers to connect one, which takes only a WebID. With a Pod, it says which one,
with a link to open it. If a save failed, it says why:

<!-- markdownlint-disable MD033 -->
<p class="side-by-side">
  <img src="{{ '/assets/images/2026-12-09/panel-browser.webp' | relative_url }}" width="408" height="252" alt="The panel without a Pod: Saving in this browser only, with a tick, and a Connect my Pod button">
  <img src="{{ '/assets/images/2026-12-09/panel-webid.webp' | relative_url }}" width="408" height="256" alt="The panel for connecting a Pod: a box for your WebID, a Next button, and a link for how to get a Pod">
  <img src="{{ '/assets/images/2026-12-09/panel-pod.webp' | relative_url }}" width="408" height="196" alt="The panel with a Pod: Saving to your Pod, with a tick, and the address alice.example with a button to open it and a More button">
  <img src="{{ '/assets/images/2026-12-09/panel-failed.webp' | relative_url }}" width="408" height="292" alt="The panel after a failed save, saying in a red box: Couldn’t save to your Pod. alice.example couldn’t be reached. Check you’re online.">
</p>
<!-- markdownlint-enable MD033 -->

The
[playground](https://solid-accord.viboko.dev/solid-save-button/){:target="_blank" rel="noopener"}
has every one of these, along with each kind of failure and some
other themes.

## Use either without the other

The button and Solid Accord's core and browser packages don't depend on each
other, in either direction. An arrow here means "uses", and there's none between
the button and the other two:

<!-- The diagram is inline svg, drawn by `just diagrams` from _diagrams/. -->
<!-- markdownlint-disable MD033 -->
<figure class="graphviz-diagram" aria-labelledby="save-button-caption">
{% include diagrams/save-button.svg %}
<figcaption id="save-button-caption" class="sr-only">How an app uses the packages. An arrow means "uses". Your app uses @viboko/solid-save-button and @viboko/solid-accord-browser. @viboko/solid-accord-browser uses @viboko/solid-accord-core. There is no arrow between @viboko/solid-save-button and either of the others. Each package links to its page on npm.</figcaption>
</figure>
<!-- markdownlint-enable MD033 -->

They only meet in the app's own code, which takes a few lines:

```ts
import {createClient} from '@viboko/solid-accord-browser';
import {createSolidSaveButton} from '@viboko/solid-save-button';

const client = createClient(identity, options);
const saveButton = createSolidSaveButton(container);

// When the button is used, the app asks the client to act
saveButton.onSave = () => client.save(currentWork());
saveButton.onConnect = webId => client.connectPod(webId, currentWork());
saveButton.onDisconnect = client.disconnectPod;

// When the client's state changes, the app has the button show it
client.onStateChange = saveButton.show;
```

So an app can use:

- **The client without the button**, by calling `client.save` from a button of
  its own, and showing the state however it likes.
- **The button without the client**, by giving it handlers that save with
  another Solid library, and calling `show` to say how it went.

They fit together so closely because the state the client reports has the same
shape as the one the button shows. Neither imports that shape from the other:
TypeScript checks that they match, in the app.

## Localisation

The button only uses English unless the app gives it other words. Everything it
says, including each failure message and what only screen readers hear, can be
replaced through one option, and anything left out stays in English:

```ts
const saveButton = createSolidSaveButton(container, {text: {
    save: 'Zapisz',
    errorNetworkFailed: ({url}) => `Nie można połączyć się z ${url}.`
}});
```

The same option can change the tone. The playground's Playful theme
swaps in simpler words for a younger child.

There's more to do. The package doesn't come with any translations yet, its
layout doesn't adapt to languages written from right to left, and the "How to
get one" link always goes to the same page in English.

## Accessibility

- **Not by colour alone.** Saving, saved and failed each have their own icon, and
  a failure adds a dot as well as turning red.
- **Said as well as shown.** The button has no line of text beneath it, but
  it keeps one for screen readers, which announces changes such as "Saving to
  your Pod…" and "Saved to your Pod."
- **By keyboard.** Both halves and everything in the panel can be reached with
  Tab, with a visible focus ring. Escape closes the panel and puts focus back on
  the button.
- **With less motion.** If your device asks for reduced motion, the spinners
  stay still, and the pulse and buzz when a save lands or fails become a glow
  and a blink.

It hasn't yet had a full accessibility review, or been tested with people who use
assistive technology, so I expect there are things to fix.

## Try it

[Open the playground](https://solid-accord.viboko.dev/solid-save-button/){:target="_blank" rel="noopener"},
pick a state and a theme, and copy the CSS it gives you. The button is MIT
licensed, has no dependencies, and its code is
[on GitHub](https://github.com/viboko/solid-accord/tree/main/packages/save-button){:target="_blank" rel="noopener"}.

As a first attempt at a shared design, it needs other people's opinions. If you
make a Solid app, or find something confusing or hard to use, please tell me
through the [contact form](/contact/).
