// The Roadmap page's diagram (see _diagrams/roadmap.mjs), drawn twice: in
// full, and narrow, for a phone, with only the lanes.
//
// Its line for today has its place drawn with the diagram, but its date is
// written here, as it is in the UK, wherever the reader is. On the day of the
// latest release, the line goes, the rest of the diagram moves up to close
// its gap, and that release's date is marked as today instead. This also
// puts the links to blog posts just after the dates they belong to, once it
// can measure them.
//
// On a phone, it crops the lanes' names to the lanes, swaps the full diagram
// for the narrow one, and shows a row's text in a card when its lozenge is
// tapped. Without it, a phone scrolls the full diagram sideways.
//
// Each phase's heading collapses or expands it, animated: its body fades,
// the phases after it move up or down, and the diagram's box grows or
// shrinks to match. Phases that are complete start collapsed, unless the
// page's address points into one, or one has today's release. Without the script, every phase is
// expanded.
(() => {
  const figure = document.querySelector(".roadmap-diagram");
  if (!figure) return;
  const wide = figure.querySelector(".roadmap--wide");
  const narrowSvg = figure.querySelector(".roadmap--narrow");

  // Today, in the UK: its date to show, and as yyyy-mm-dd, from its parts,
  // in case the locale puts them another way.
  const now = new Date();
  const label = now.toLocaleDateString("en-GB", {
    timeZone: "Europe/London",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/London",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
      .formatToParts(now)
      .map(({ type, value }) => [type, value]),
  );
  const iso = `${parts.year}-${parts.month}-${parts.day}`;

  // Puts a TODAY lozenge just after the date before it.
  const placeLozenge = (date, lozenge) => {
    const x = Number(date.getAttribute("x")) + date.getComputedTextLength() + 12;
    lozenge.setAttribute("transform", `translate(${x} 0)`);
    lozenge.removeAttribute("display");
  };

  // How far each version closes up on the day of a release, and the phase
  // whose section had today's line in it.
  const closed = new Map();

  // Each version has two groups for today: the line, with the lanes' stretch
  // across it, drawn first, then the TODAY lozenge, and in full, the date.
  for (const svg of [wide, narrowSvg]) {
    const [across, today] = svg.querySelectorAll(".roadmap__today");
    if (across.dataset.release === iso) {
      const gap = Number(today.dataset.gap);
      closed.set(svg, { gap, section: across.closest(".roadmap__section") });
      across.setAttribute("display", "none");
      today.setAttribute("display", "none");
      svg.querySelector(".roadmap__below-today").setAttribute("transform", `translate(0 ${-gap})`);
      // On a phone, the release's row has a today line of its own.
      svg.querySelector(".roadmap__release-line")?.removeAttribute("display");
      const [x, y, width, height] = svg.getAttribute("viewBox").split(" ").map(Number);
      svg.setAttribute("viewBox", `${x} ${y} ${width} ${height - gap}`);
      // The release's TODAY lozenge: after its date in full, and on a phone,
      // where there's no date, already in its place on the row.
      const dated = svg.querySelector(`.roadmap__dated[data-date="${iso}"]`);
      const lozenge = dated?.querySelector(".roadmap__today-lozenge");
      const date = dated?.querySelector(".roadmap__date");
      if (date) placeLozenge(date, lozenge);
      else lozenge?.removeAttribute("display");
      // /roadmap/#today now goes to the release's row, in either version.
      const link = today.querySelector(".roadmap__today-link");
      link.removeAttribute("id");
      delete link.dataset.today;
      const row = dated?.closest(".roadmap__row");
      if (row && svg === wide) row.id = "today";
      else if (row) row.dataset.today = "";
    } else {
      const date = today.querySelector(".roadmap__today-date");
      if (date) {
        date.textContent = label;
        placeLozenge(date, today.querySelector(".roadmap__today-lozenge"));
      }
    }
  }

  // Puts each link to a blog post just after its date, or after the TODAY
  // lozenge beside the date on the day.
  for (const post of wide.querySelectorAll(".roadmap__post")) {
    const row = post.closest(".roadmap__row");
    const date = row.querySelector(".roadmap__date");
    const lozenge = row.querySelector(".roadmap__today-lozenge:not([display])");
    const after = lozenge ?? date;
    const box = after.getBBox();
    const shift = lozenge ? Number(lozenge.transform.baseVal.consolidate()?.matrix.e ?? 0) : 0;
    post.setAttribute("transform", `translate(${shift + box.x + box.width + 14} 0)`);
  }

  // Collapsing and expanding phases, in both versions at once. Each section
  // after a collapsed one moves up by as much as the collapsed one's body,
  // and on the day of a release, the sections after today's line's move up
  // by its gap too. Each version's box is as tall as what's left showing.
  const collapsed = new Set(
    [...wide.querySelectorAll('.roadmap__section[data-status="complete"]')].map((section) => section.dataset.phase),
  );
  // On the day of a release, its phase starts expanded, to show TODAY.
  const released = wide.querySelector(`.roadmap__dated[data-date="${iso}"]`)?.closest(".roadmap__section");
  if (released) collapsed.delete(released.dataset.phase);

  const layOut = () => {
    for (const svg of [wide, narrowSvg]) {
      const release = closed.get(svg);
      let shift = 0;
      for (const section of svg.querySelectorAll(".roadmap__section")) {
        section.style.transform = shift ? `translateY(${-shift}px)` : "";
        const isCollapsed = collapsed.has(section.dataset.phase);
        section.classList.toggle("is-collapsed", isCollapsed);
        const ownGap = release?.section === section ? release.gap : 0;
        if (isCollapsed) shift += Number(section.dataset.collapse) - ownGap;
        shift += ownGap;
      }
      const viewHeight = Number(svg.getAttribute("viewBox").split(" ")[3]);
      const scale = svg.getBoundingClientRect().height / viewHeight;
      svg.parentElement.style.height = `${(viewHeight - shift + (release?.gap ?? 0)) * scale}px`;
    }
  };

  const toggle = (phase, open) => {
    if (open ?? collapsed.has(phase)) collapsed.delete(phase);
    else collapsed.add(phase);
    layOut();
  };

  for (const svg of [wide, narrowSvg]) {
    svg.addEventListener("click", (event) => {
      const heading = event.target.closest(".roadmap__phase");
      if (!heading) return;
      event.preventDefault();
      toggle(heading.closest(".roadmap__section").dataset.phase);
    });
  }

  // On a phone: the narrow diagram, and the card.
  const header = figure.querySelector(".roadmap--header");
  const card = figure.querySelector(".roadmap-card");
  const cardBody = card.querySelector(".roadmap-card__body");
  const narrow = window.matchMedia("(width <= 47rem)");
  const headerWidth = header.getAttribute("viewBox").split(" ")[2];
  let tapped = null;

  const closeCard = () => {
    card.hidden = true;
    tapped?.classList.remove("is-tapped");
    tapped = null;
  };

  const paragraph = (className) => {
    const p = document.createElement("p");
    if (className) p.className = className;
    return p;
  };

  // A line of a note, with an address in it, such as
  // solid-blocks.viboko.dev, as a link to the site.
  const appendNote = (p, text) => {
    const site = text.match(/[a-z0-9-]+\.viboko\.dev/);
    if (!site) return p.append(text);
    const a = document.createElement("a");
    a.href = `https://${site[0]}/`;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = site[0];
    p.append(text.slice(0, site.index), a, text.slice(site.index + site[0].length));
  };

  // The card's text, from the full diagram's row: its date and blog post, if
  // it has them, then each release's name, in its track's colour, and its
  // note.
  const openCard = (row, source) => {
    closeCard();
    tapped = row;
    row.classList.add("is-tapped");
    cardBody.replaceChildren();
    const date = source.querySelector(".roadmap__date");
    if (date) {
      const p = paragraph("roadmap-card__date");
      p.append(date.textContent);
      const post = source.querySelector(".roadmap__post");
      if (post) {
        const a = document.createElement("a");
        a.href = post.getAttribute("href");
        a.textContent = "Blog post";
        p.append(a);
      }
      cardBody.append(p);
    }
    let p;
    for (const text of source.querySelectorAll(".roadmap__item :is(.roadmap__name, .roadmap__note)")) {
      if (text.classList.contains("roadmap__name")) {
        p = paragraph();
        const name = document.createElement("strong");
        name.className = [...text.classList].find((c) => c.startsWith("roadmap--")) ?? "";
        name.textContent = text.textContent;
        p.append(name);
        cardBody.append(p);
      } else {
        appendNote(p, p.childNodes.length > 1 ? ` ${text.textContent}` : text.textContent);
      }
    }
    card.hidden = false;
  };

  // A phase's, a row's or today's address names the full diagram's, which a
  // phone hides, so on a phone this finds the narrow diagram's instead, and
  // marks a phase's heading as linked to. Either way, it expands the phase
  // it's in, and scrolls to it, since the browser's own scroll came before
  // the phases collapsed, or into one that was.
  const showTarget = () => {
    for (const marked of narrowSvg.querySelectorAll(".is-target")) marked.classList.remove("is-target");
    if (!location.hash) return;
    const id = CSS.escape(decodeURIComponent(location.hash.slice(1)));
    const target = narrow.matches
      ? narrowSvg.querySelector(`[data-phase="${id}"], [data-row="${id}"]${id === "today" ? ", [data-today]" : ""}`)
      : wide.querySelector(`#${id}`);
    if (!target) return;
    if (narrow.matches && target.matches(".roadmap__phase")) target.classList.add("is-target");
    const section = target.closest(".roadmap__section");
    if (collapsed.has(section.dataset.phase)) toggle(section.dataset.phase, true);
    target.scrollIntoView({ block: "start" });
  };
  window.addEventListener("hashchange", showTarget);

  const applyWidth = () => {
    figure.classList.toggle("is-narrow", narrow.matches);
    const [x, y, , height] = header.getAttribute("viewBox").split(" ");
    const width = narrow.matches ? header.dataset.narrowWidth : headerWidth;
    header.setAttribute("viewBox", `${x} ${y} ${width} ${height}`);
    if (!narrow.matches) closeCard();
    layOut();
    showTarget();
  };
  narrow.addEventListener("change", applyWidth);
  layOut();
  applyWidth();

  // The boxes' heights follow the page's width. Changes after this first
  // layout are animated.
  let lastWidth = figure.clientWidth;
  new ResizeObserver(() => {
    if (figure.clientWidth === lastWidth) return;
    lastWidth = figure.clientWidth;
    layOut();
  }).observe(figure);
  requestAnimationFrame(() => figure.classList.add("is-ready"));

  narrowSvg.addEventListener("click", (event) => {
    const item = event.target.closest(".roadmap__item");
    if (!item) return;
    event.preventDefault();
    const row = item.closest(".roadmap__row");
    const source = document.getElementById(item.dataset.row)?.closest(".roadmap__row");
    if (row === tapped || !source) closeCard();
    else openCard(row, source);
  });
  card.querySelector(".roadmap-card__close").addEventListener("click", closeCard);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeCard();
  });
  document.addEventListener("click", (event) => {
    if (tapped && !figure.contains(event.target)) closeCard();
  });
})();
