(() => {
  // On the Demos page: picking a thumbnail shows its demo in the player,
  // pauses the one that was playing, and marks the thumbnail as current.
  // The address records the demo, as /demos/#id, so it can be linked to and
  // Back returns to the one before. Without this script, the links still
  // work: the stylesheet shows whichever demo the address names.
  const demos = document.querySelector(".demos");
  if (!demos) return;
  demos.classList.add("is-scripted");

  const sections = [...demos.querySelectorAll(".demos__demo")];
  const thumbs = [...demos.querySelectorAll(".demos__thumb")];
  const player = demos.querySelector(".demos__player");

  const show = (id) => {
    const current = sections.find((section) => section.id === id) || sections[0];
    sections.forEach((section) => {
      const isCurrent = section === current;
      section.classList.toggle("is-current", isCurrent);
      if (!isCurrent) section.querySelector("video")?.pause();
    });
    thumbs.forEach((thumb) => {
      if (thumb.hash === `#${current.id}`) thumb.setAttribute("aria-current", "true");
      else thumb.removeAttribute("aria-current");
    });
  };

  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", (event) => {
      event.preventDefault();
      const id = thumb.hash.slice(1);
      if (location.hash !== thumb.hash) history.pushState(null, "", thumb.hash);
      show(id);
      // The thumbnail may be a long way down the page, so bring the player
      // back into view.
      if (player.getBoundingClientRect().top < 0) {
        player.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  window.addEventListener("popstate", () => show(location.hash.slice(1)));
  show(location.hash.slice(1));
})();
