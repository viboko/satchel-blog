(() => {
  // On the blog: turns the Older posts link into a Load more posts button,
  // which fetches the next page of posts and adds its cards to the grid,
  // so the reader stays on one page. Without this script, the link goes to
  // the next page as normal.
  //
  // The address records how far the reader has got, as ?upto=3, so that
  // coming Back from a post loads the same posts again and returns to the
  // same place.
  const grid = document.getElementById("post-cards");
  const nav = document.querySelector(".pagination");
  const older = nav && nav.querySelector('a[rel="next"]');
  if (!grid || !older) return;

  let next = older.href;
  let upto = 0;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "load-more";
  button.textContent = "Load more posts";

  // Says what happened, for screen readers.
  const status = document.createElement("p");
  status.className = "sr-only";
  status.setAttribute("role", "status");

  const thisPage = () => {
    const match = location.pathname.match(/\/page(\d+)\/?$/);
    return match ? Number(match[1]) : 1;
  };

  const record = () => {
    const url = new URL(location.href);
    url.searchParams.set("upto", String(upto));
    history.replaceState(history.state, "", url);
  };

  // Fetches the next page and adds its cards, returning the first new one.
  const loadNext = async () => {
    const response = await fetch(next);
    if (!response.ok) throw new Error(`Fetching ${next} gave ${response.status}`);
    const page = new DOMParser().parseFromString(await response.text(), "text/html");
    const cards = [...page.querySelectorAll("#post-cards > li")];
    cards.forEach((card) => grid.append(document.importNode(card, true)));
    const after = page.querySelector('.pagination a[rel="next"]');
    next = after ? new URL(after.getAttribute("href"), next).href : null;
    upto += 1;
    return cards.length ? grid.children[grid.children.length - cards.length] : null;
  };

  // With no more pages, the button goes.
  const finish = () => {
    if (!next) button.remove();
  };

  button.addEventListener("click", async () => {
    button.disabled = true;
    button.textContent = "Loading…";
    try {
      const first = await loadNext();
      record();
      status.textContent = next ? "More posts loaded." : "More posts loaded. That's every post.";
      finish();
      const link = first && first.querySelector("a");
      if (link) link.focus();
      button.disabled = false;
      button.textContent = "Load more posts";
    } catch (error) {
      // Go to the page instead, as the link would have.
      console.error(error);
      location.href = next;
    }
  });

  // The link and the page count give way to the button. On a later page,
  // the link to newer posts stays.
  older.replaceWith(button);
  const count = nav.querySelector(".pagination__status");
  if (count) count.remove();
  nav.after(status);
  upto = thisPage();

  // Coming back to a page the reader had loaded more of: load the same
  // posts, then scroll to where they were.
  const wanted = Number(new URLSearchParams(location.search).get("upto"));
  if (wanted > upto) {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    (async () => {
      try {
        while (next && upto < wanted) await loadNext();
      } catch (error) {
        console.error(error);
      }
      finish();
      const y = history.state && history.state.y;
      if (typeof y === "number") window.scrollTo(0, y);
    })();
  }

  // Remember where the reader was, for coming back.
  window.addEventListener("pagehide", () => {
    history.replaceState({ ...history.state, y: window.scrollY }, "");
  });
})();
