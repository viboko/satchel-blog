---
title: Describing a child's work in their Pod
description: >-
  The first version of Solid Accord's vocabulary is one shape, which says how
  a child's work is described in their Pod so that any app can find it. What
  it asks for, what it leaves to the app, and what later versions will add.
image: /assets/images/diagrams/two-works.png
image_alt: >-
  Two works side by side, a Scratch project from Solid Blocks and a haiku
  from Haiku Pad, each under its app's icon, with its title, content and
  last change, and both pointing at the same shape, WorkV1.
---

Solid Accord's vocabulary is to be a set of shared terms for describing a
child's work, their guardians, and the decisions they make together about who
can see it. Its first version is out, in
[`@viboko/solid-accord-vocabulary`](https://www.npmjs.com/package/@viboko/solid-accord-vocabulary){:target="_blank" rel="noopener"},
and it's small on purpose: a single shape, and no new classes or properties.
That's the part the apps need today, and the rest arrives alongside the code
that will use it.

This post is about what that one shape does, and what it leaves to the app.

## What a saved work looks like

Everything in a Solid Pod is a **resource**, with an address of its own on
the web. A **container** is a resource that holds others, and its address ends
in a slash. When an app built on Solid Accord saves a child's work, it gives
the work a container of its own in their Pod, inside a container for the app.
The content is one resource, and beside it is a small one called `meta.ttl`
that describes it:

<!-- markdownlint-disable MD033 -->
<figure class="pod-tree" aria-label="How a saved work is laid out in Alice's Pod">
<ul>
<li>{% include pod-tree-item.html kind="container" name="https://alice.example/" note="Alice's Pod" %}
<ul>
<li>{% include pod-tree-item.html kind="container" name="solid-blocks/" note="Solid Blocks' container" %}
<ul>
<li>{% include pod-tree-item.html kind="container" name="1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed/" note="the work's own container" %}
<ul>
<li>{% include pod-tree-item.html kind="resource" name="content.sb3" note="the Scratch project itself" %}</li>
<li>{% include pod-tree-item.html kind="resource" name="meta.ttl" note="what it is, and what it's called" %}</li>
</ul>
</li>
</ul>
</li>
<li>{% include pod-tree-item.html kind="container" name="haiku-pad/" note="Haiku Pad's container" %}</li>
</ul>
</li>
</ul>
<figcaption class="pod-tree__key"><span>{% include icons/container.svg %}a container</span><span>{% include icons/resource.svg %}a resource</span></figcaption>
</figure>
<!-- markdownlint-enable MD033 -->

`meta.ttl` is written in Turtle, a way of writing RDF, the data model Solid
uses. Here's the one for a Scratch project saved from Solid Blocks:

```turtle
<https://alice.example/solid-blocks/1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed/> a schema:SoftwareSourceCode ;
    dcterms:conformsTo <https://solid-accord.viboko.dev/ns/shapes/work/v1.ttl#WorkV1> ;
    schema:programmingLanguage wd:Q275131 ;   # Scratch
    schema:name "Hippo walk" ;
    schema:encoding <https://alice.example/solid-blocks/1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed/content.sb3> ;
    schema:dateModified "2026-11-30T10:05:00.000Z"^^xsd:dateTime .
```

It's built from vocabularies and data that already exist:

- **[schema.org](https://schema.org/){:target="_blank" rel="noopener"}**, which
  most of the web uses to describe things, provides most of the classes and
  properties, such as `SoftwareSourceCode` and `name`.
- **[Dublin Core](https://www.dublincore.org/specifications/dublin-core/dcmi-terms/){:target="_blank" rel="noopener"}**,
  which libraries have used for decades, provides `conformsTo`.
- **[Wikidata](https://www.wikidata.org/){:target="_blank" rel="noopener"}**,
  the open database behind Wikipedia, provides the entry for Scratch
  itself,
  [`Q275131`](https://www.wikidata.org/wiki/Q275131){:target="_blank" rel="noopener"}.

The only name Solid Accord adds is the one after `conformsTo`. It isn't a
class or a property, but the name of a set of rules, called a **shape**.

## One shape, for every app

A vocabulary says what its terms mean. It doesn't say which of them a piece of
data has to have: in RDF, a work with no title isn't wrong, its title just
isn't known. A shape supplies those missing rules, written in
[SHACL](https://www.w3.org/TR/shacl/){:target="_blank" rel="noopener"}, a W3C
standard for checking RDF, much as JSON Schema checks JSON.

The first version's shape is called
[`WorkV1`](https://solid-accord.viboko.dev/ns/shapes/work/v1.ttl#WorkV1){:target="_blank" rel="noopener"}.
It asks every work for exactly one title, at least one resource holding its content, and exactly one time
it last changed.
These are its four properties:

<!-- markdownlint-disable MD033 -->
<div class="shape-table" tabindex="0" role="region" aria-label="The WorkV1 shape's properties">
<table>
<thead>
<tr><th scope="col">Property</th><th scope="col">How many</th><th scope="col">Value</th><th scope="col">Rule</th></tr>
</thead>
<tbody>
<tr>
<td><a href="https://purl.org/dc/terms/conformsTo" target="_blank" rel="noopener"><code>dcterms:conformsTo</code></a></td>
<td>at least 1</td>
<td>must be <a href="https://solid-accord.viboko.dev/vocabulary/#WorkV1" target="_blank" rel="noopener"><code>WorkV1</code></a></td>
<td>A work in format 1 says so, with <code>dcterms:conformsTo</code> and this shape's address.</td>
</tr>
<tr>
<td><a href="https://schema.org/name" target="_blank" rel="noopener"><code>schema:name</code></a></td>
<td>exactly 1</td>
<td>a literal of type <a href="https://www.w3.org/2001/XMLSchema#string" target="_blank" rel="noopener"><code>xsd:string</code></a> or <a href="https://www.w3.org/1999/02/22-rdf-syntax-ns#langString" target="_blank" rel="noopener"><code>rdf:langString</code></a></td>
<td>A work has one title, a string, in any language or none.</td>
</tr>
<tr>
<td><a href="https://schema.org/encoding" target="_blank" rel="noopener"><code>schema:encoding</code></a></td>
<td>at least 1</td>
<td>an address</td>
<td>A work names at least one content resource, each by its address.</td>
</tr>
<tr>
<td><a href="https://schema.org/dateModified" target="_blank" rel="noopener"><code>schema:dateModified</code></a></td>
<td>exactly 1</td>
<td>a literal of type <a href="https://www.w3.org/2001/XMLSchema#dateTime" target="_blank" rel="noopener"><code>xsd:dateTime</code></a></td>
<td>A work has one last change, an <code>xsd:dateTime</code>.</td>
</tr>
</tbody>
</table>
</div>
<!-- markdownlint-enable MD033 -->

The line that matters most is the first: `dcterms:conformsTo` says "this is a
work, described the way `WorkV1` says". Anything that wants a list of a
child's work, such as the dashboard I'm building next, looks for that line,
and then knows what it can rely on. It doesn't matter which app saved the
work. A Scratch project from Solid Blocks and a haiku from
[Haiku Pad](/blog/2026-12-07-haiku-pad-v0-1-0/), the tiny second app that
yesterday's post introduced, are described differently, but meet the same
shape.

## The app says what kind of work it is

What kind of work it is, in the shaded rows of the diagram below, is left to
the app. Solid Accord doesn't keep a list of the kinds of work there are. A
list like that would need a Scratch project, a poem, an essay, a charcoal
sketch, a song and a grave rubbing, and someone to keep adding to it forever.
Instead, an app uses schema.org's types, and points at shared concepts in
Wikidata:

<!-- The diagrams are inline svg, drawn by `just diagrams` from _diagrams/. -->
<!-- markdownlint-disable MD033 -->
<figure class="graphviz-diagram" aria-labelledby="two-works-caption">
{% include diagrams/two-works.svg %}
<figcaption id="two-works-caption" class="sr-only">Two works, side by side, each under its app's icon. A Scratch project from Solid Blocks is a schema:SoftwareSourceCode whose programmingLanguage is Scratch, named "Hippo walk", with its content in content.sb3, last changed on 30 November 2026 at 10:05. A haiku from Haiku Pad is a schema:CreativeWork whose additionalType is poem and whose genre is haiku, named "Ask the oak tree first", with its content in content.txt, last changed on 7 December 2026 at 18:40. The rows saying what kind of work each is are shaded: the app chooses them, and the shape doesn't check them. Their terms link to schema.org and Wikidata. Both name WorkV1 with conformsTo, and an arrow from each points to the shape WorkV1, which asks for one title, at least one content resource and one last change. WorkV1 links to the vocabulary page.</figcaption>
</figure>
<!-- markdownlint-enable MD033 -->

- **A Scratch project** is `SoftwareSourceCode`, written in
  [Scratch](https://www.wikidata.org/wiki/Q275131){:target="_blank" rel="noopener"}.
- **A haiku** is a `CreativeWork` that's a
  [poem](https://www.wikidata.org/wiki/Q5185279){:target="_blank" rel="noopener"},
  in the genre
  [haiku](https://www.wikidata.org/wiki/Q37707){:target="_blank" rel="noopener"}.
  Any poetry app can open it as a poem, and an app that only wants haiku can
  look for the genre.

The cost is that Wikidata's names, such as
[`Q37707`](https://www.wikidata.org/wiki/Q37707){:target="_blank" rel="noopener"},
mean nothing to a person, and apps have to agree which concepts to look for. It also runs into
one of Solid's own rough edges. Solid's
[type index](https://solid.github.io/type-indexes/){:target="_blank" rel="noopener"},
where an app records which container holds which kind of data, can only say
"creative works", not "creative works whose genre is haiku".

## Open, and versioned in its address

Two more choices make the shape easy to live with.

<!-- markdownlint-disable MD033 -->
<div class="choice">
<span class="choice__icon">{% include icons/open.svg %}</span>
<div markdown="1">

**It's open.** An app can say anything else it likes about a work, such as
the sprites in a Scratch project or a haiku's syllable count, without the
work failing the check. SHACL can close a shape, so that anything it doesn't
list is an error. `WorkV1` never will.

</div>
</div>
<!-- markdownlint-enable MD033 -->

<!-- markdownlint-disable MD033 -->
<div class="choice">
<span class="choice__icon">{% include icons/version.svg %}</span>
<div markdown="1">

**Its version is in its address.** The shape lives at
[`…/ns/shapes/work/v1.ttl`](https://solid-accord.viboko.dev/ns/shapes/work/v1.ttl){:target="_blank" rel="noopener"}.
If the format ever changes in a way older apps can't read, the new one goes
at `v2.ttl`, beside it. A work says which shape it meets, so a work saved in
format 1 can still be checked against format 1 long after format 2 exists.

</div>
</div>
<!-- markdownlint-enable MD033 -->

## Future versions

This version only describes the work itself. Later ones will expand the
package to describe the relationship between children and their guardians,
and to handle sharing and permissions: who a child would like to share their
work with, and what they and their guardian have agreed.
