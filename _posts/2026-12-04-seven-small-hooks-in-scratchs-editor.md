---
title: Seven small hooks in Scratch's editor
description: >-
  To embed Scratch's editor in an app with its own storage, I needed a few
  changes to it. They're kept small, with nothing about Satchel in them, so
  they can be offered back to Scratch.
image: /assets/images/2026-12-04/save-now.webp
image_alt: >-
  The editor's File menu open, with Save now highlighted, between New and
  Load from your computer.
---

Solid Blocks embeds Scratch's editor. Most of what it needs, the editor
already offers to an app that embeds it: props to pass in, and callbacks to
hear from. A few things it didn't, so I keep a fork,
[viboko/scratch-editor](https://github.com/viboko/scratch-editor){:target="_blank" rel="noopener"}, with a
branch called `hooks` that adds them.

The rule for that branch is that nothing in it is about Satchel. Each change
gives *any* embedding app something it couldn't do before. That keeps the fork
thin and easy to keep up to date with Scratch, and it means each change can be
offered upstream as it is. Each one is a single commit, on its own branch from
Scratch's `develop`, so you can see the whole of a change in one place.

An app passes the props when it renders the editor, as with any of the
editor's own:

```ts
import {EditorState, createStandaloneRoot} from '@scratch/scratch-gui/standalone';

const state = new EditorState({});
const gui = createStandaloneRoot(state, document.getElementById('app'));
gui.render({
    // ... the editor's props, and the ones below
});
```

## Saving

The first three let an app that saves the project somewhere of its own take
the place of Scratch's project server: in the menu, in showing where saves go,
and in knowing what's unsaved.

### 1. Handle Save now

An app with its own storage needs File > Save now, and Ctrl/Cmd+S, to save
there. Without this, both save to Scratch's project server, and the menu item
only appears when autosaving to that server is on too. The app can now pass an
`onClickSave` prop, which both use, following the pattern the editor already
has for `onClickLogin`.

![The editor's File menu open, with Save now highlighted, between New and Load from your computer]({{ '/assets/images/2026-12-04/save-now.webp' | relative_url }})

```ts
gui.render({
    // File > Save now, and Ctrl/Cmd+S
    onClickSave: () => saveProject()
});
```

{% include change-link.html commit="f8a7f0c0cba778cfba91bb9d36fdadbb235260a8" %}

### 2. A place for the app's own save status

Where scratch.mit.edu says "Save Now" and "Project saved." in the menu bar, an
app with its own storage needs to say where its saves go. A `saveStatusRef`
prop gives it an empty element in that spot to fill however it likes.
Solid Blocks puts its split Save button there, which saves, and shows
whether saves go to this computer or the child's Pod.

![The Save button in the menu bar, with its panel open below it for connecting a Pod, asking for your WebID]({{ '/assets/images/2026-12-04/save-button-panel.webp' | relative_url }})

```ts
const saveButton = document.createElement('div');

gui.render({
    // Called with the empty element once it's in the page, and with null when it's removed
    saveStatusRef: (slot: HTMLElement | null) => slot?.append(saveButton)
});
```

{% include change-link.html commit="db19dd0e20745e49d89bab700198fddf83d70174" %}

### 3. Know when the project changes, and when it's saved

The editor keeps track of whether the project has unsaved changes, and warns
before the page is left if it has. It only knew about its own saves, though,
and only it could see the changes. Two small additions let an app that saves
the project itself take part. An `onProjectChanged` prop tells the app the
first time the project is edited after it was opened or saved, so it can show
that there's something to save. And `setProjectUnchanged`, which the editor's
own saves use, is now exported, so the app can say the project is saved once
its own save has finished, and leaving the page doesn't warn.

![The Save button switching between saved, with a tick, and unsaved changes, with a save icon]({{ '/assets/images/2026-12-04/save-states.gif' | relative_url }})

```ts
import {setProjectUnchanged} from '@scratch/scratch-gui/standalone';

gui.render({
    // The first edit after the project is opened or saved
    onProjectChanged: () => showUnsaved()
});

// Once the app's own save has finished
state.store.dispatch(setProjectUnchanged());
```

{% include change-link.html commit="3d3d98712a6a522f8204edf86e2e577547882c49" %}

## The interface

The other four change how the editor looks. Solid Blocks is built on Scratch,
but it isn't Scratch, and shouldn't look as if it were: yesterday's post,
[Following Scratch's Trademark Guidelines](/blog/2026-12-03-following-scratchs-trademark-guidelines/),
explains what that asks for. These are the parts of it that needed the editor
to change.

### 4. Give the editor its own colours

Scratch's purple isn't a trademark, but it's a large part of what makes the
editor look like Scratch. The editor's colours were fixed when its CSS was
built, so an app couldn't change them. Now each one can be overridden with a
CSS custom property, and the editor looks just as before when none is set.

Solid Blocks sets just one, `--scratch-gui-looks-secondary`, Scratch's purple,
to deep plum:

```css
:root {
    --scratch-gui-looks-secondary: #2b2340;
}
```

That one line recolours the menu bar, the libraries' title bars, the selected
tabs, the highlights and the icons, everywhere in the editor, including the
pop-ups, as the editor and its backdrop library show here. Its darker shade
and its see-through versions are made from it, so they're deep plum too.
The icons Scratch drew in purple are image files, which can't read the page's
colours, so they're now drawn in whatever `--scratch-gui-looks-secondary` is:
deep plum, in Solid Blocks. The paint editor reads the same property.

<!-- markdownlint-disable MD033 -->
<p class="side-by-side">
  <img src="{{ '/assets/images/2026-12-04/editor.webp' | relative_url }}" alt="Solid Blocks with the Hippo walk project open: the menu bar in deep plum, and the rest of the editor as in Scratch">
  <img src="{{ '/assets/images/2026-12-04/backdrops.webp' | relative_url }}" alt="The backdrop library, its title bar in the same deep plum">
</p>
<!-- markdownlint-enable MD033 -->

Five colours make up most of what you see. These are the five, as Solid Blocks
has them: the deep plum it sets, and the other four as Scratch has them, ready to
change the same way.

![The editor's five main colours: looks-secondary in deep plum, set by Solid Blocks, then ui-primary, ui-secondary and ui-tertiary in pale blues, and motion-primary in blue, all four Scratch's own]({{ '/assets/images/2026-12-04/colour-swatches.svg' | relative_url }})

Each property stands on its own: setting these five leaves every other colour
as Scratch has it.

<!-- markdownlint-disable MD033 -->
<aside class="post-aside">
<span class="post-aside__icon">{% include icons/info.svg %}</span>
<div markdown="1">
The name, `looks-secondary`, is a leftover. Scratch gives each category of
blocks three shades: Looks blocks are filled with their primary, `#9966FF`,
and edged with their secondary, `#855CD6`, the darker shade. Somewhere along
the way, the editor's CSS took that second Looks shade as the accent colour
for everything else, and kept its name. So the colour of the menu bar is called `looks-secondary`,
though it has nothing to do with Looks any more, and there's no
`looks-primary` in the CSS at all. The blocks themselves don't read these
properties: their colours come from the editor's colour modes, such as high
contrast, so the Looks blocks stay purple whatever an app sets here.
</div>
</aside>
<!-- markdownlint-enable MD033 -->

{% include change-link.html commit="fcb7c2b2fe864e2282f12d9713ac38195062506d" %}

### 5. Show the given logo

Scratch's logo is one of its trademarks, so Solid Blocks needs its own in the
menu bar, as [yesterday's post](/blog/2026-12-03-following-scratchs-trademark-guidelines/) explains. The
menu bar takes a `logo` prop, but since an Android version of Scratch's logo
was added in April 2025, it has ignored it. This one is a bug fix rather than a
new hook: the menu bar now shows the logo it's given.

![Solid Blocks' icon, a stack of cubes, at the left of the menu bar, before the Settings, File and Edit menus]({{ '/assets/images/2026-12-04/logo.webp' | relative_url }})

```ts
import icon from './solid-blocks-icon.svg';

gui.render({
    logo: icon // any image URL
});
```

{% include change-link.html commit="5a14a5a31ea5f302475b63d629dbfc017fa5df33" %}

### 6. Hide bundled library items

The editor's libraries of sprites, costumes, backdrops and sounds come bundled
with it, and include Scratch's characters, such as the Scratch Cat, which are
trademarks too ([yesterday's post](/blog/2026-12-03-following-scratchs-trademark-guidelines/) has more).
An app could already add to the libraries, but couldn't take anything away. A
`hiddenLibraryAssets` prop lets it leave items out by name, and they're left
out of the Surprise buttons too. Solid Blocks hides Scratch's characters, and
offers its own Hippo, Hippo with a satchel, and Satchel sprites instead.

![The sprite library, with Solid Blocks' Hippo and Hippo with a satchel among the editor's own sprites]({{ '/assets/images/2026-12-04/library.webp' | relative_url }})

```ts
gui.render({
    hiddenLibraryAssets: {
        sprites: ['Cat', 'Cat 2', 'Gobo', 'Pico', 'Nano', 'Giga', 'Tera'],
        costumes: ['Cat-a', 'Cat-b', 'Gobo-a', 'Gobo-b', 'Gobo-c'],
        sounds: ['Meow']
    },
    // The editor's own prop for adding to the libraries: a sprite can take a hidden one's name
    dynamicAssets: {sprites: [hippo, hippoWithSatchel, satchel]}
});
```

{% include change-link.html commit="ecbd1a8239b9f26be1382be2c4b5c37eda509cf0" %}

### 7. Choose the loading screen's messages

While a project loads, the editor shows a message such as "Creating blocks …",
picked at random every few seconds from a fixed list. A few of them name
Scratch's characters, the same ones the libraries leave out, as
[yesterday's post](/blog/2026-12-03-following-scratchs-trademark-guidelines/) covers: "Herding cats …",
"Transmitting nanos …" and "Inflating gobos …". A `loadingMessages` prop now
replaces the list, and the editor's own list is exported, so an app can leave a
few out rather than copy the rest. The messages it keeps keep their
translations.

![The loading screen, saying "Loading Project" and "Creating blocks …"]({{ '/assets/images/2026-12-04/loading.webp' | relative_url }})

```ts
import {defaultLoadingMessages} from '@scratch/scratch-gui/standalone';

// Herding cats, transmitting nanos and inflating gobos
const hidden = new Set(['gui.loader.message5', 'gui.loader.message6', 'gui.loader.message7']);

gui.render({
    loadingMessages: defaultLoadingMessages.filter(({message}) => !hidden.has(message.id))
});
```

{% include change-link.html commit="5a4637f73cf09de63ee0a453f4aba039ad2de352" %}
