(() => {
  // On the Releases page: tapping a part's card, anywhere but its links,
  // selects it. The address changes to the card's, as if its lozenge (a
  // link to it) had been followed, but the page doesn't jump to it.
  // Without this script, the lozenge link and :target do the same, with
  // the jump.
  const cards = document.querySelectorAll(".vreleases__part");
  document.documentElement.classList.add("release-select");
  const SELECTED = "vreleases__part--selected";

  const select = (card) => {
    cards.forEach((other) => {
      const isThis = other === card;
      other.classList.toggle(SELECTED, isThis);
      const lozenge = other.querySelector(".vreleases__heading a");
      if (lozenge) {
        if (isThis) {
          lozenge.setAttribute("aria-current", "true");
        } else {
          lozenge.removeAttribute("aria-current");
        }
      }
    });
  };

  const fromAddress = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const card = id && document.getElementById(id);
    select(card && card.classList.contains("vreleases__part") ? card : null);
  };

  cards.forEach((card) => {
    card.addEventListener("click", (event) => {
      // Its other links go where they say.
      const link = event.target.closest("a");
      if (link && !link.closest(".vreleases__heading")) return;
      // Selecting text isn't choosing the card.
      if (String(window.getSelection())) return;

      event.preventDefault();
      if (location.hash !== "#" + card.id) {
        history.pushState(null, "", "#" + card.id);
      }
      select(card);
    });
  });

  window.addEventListener("popstate", fromAddress);
  fromAddress();
})();
