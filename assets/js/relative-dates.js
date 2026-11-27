// Shows a recent release date as "today", "yesterday" or "4 days ago",
// counting in the visitor's own calendar days. Older dates, and any in the
// future, keep the plain date the page was built with. The full date stays
// as the tooltip either way.
(function () {
  "use strict";

  var RECENT_DAYS = 14;
  var dayMs = 24 * 60 * 60 * 1000;

  function startOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  var today = startOfDay(new Date());

  document.querySelectorAll("time[data-relative]").forEach(function (time) {
    var parts = time.getAttribute("datetime").split("-").map(Number);
    var released = new Date(parts[0], parts[1] - 1, parts[2]);
    var days = Math.round((today - startOfDay(released)) / dayMs);

    time.title = released.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    if (days < 0 || days > RECENT_DAYS) {
      return;
    }
    if (days === 0) {
      time.textContent = "today";
    } else if (days === 1) {
      time.textContent = "yesterday";
    } else {
      time.textContent = days + " days ago";
    }
  });
})();
