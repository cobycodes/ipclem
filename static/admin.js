(function () {
  const timeFormat = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  function ago(date) {
    const seconds = Math.round((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return "just now";
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return minutes + " min ago";
    const hours = Math.round(minutes / 60);
    if (hours < 24) return hours + (hours === 1 ? " hour ago" : " hours ago");
    const days = Math.round(hours / 24);
    return days + (days === 1 ? " day ago" : " days ago");
  }

  function localizeTimes() {
    document.querySelectorAll(".dash-when").forEach((el) => {
      const date = new Date(el.getAttribute("datetime"));
      if (!isNaN(date)) el.textContent = timeFormat.format(date);
    });
    document.querySelectorAll("[data-ago]").forEach((el) => {
      const date = new Date(el.getAttribute("data-ago"));
      if (!isNaN(date)) el.textContent = ago(date);
    });
  }

  function setExpanded(row, open) {
    const detail = row.nextElementSibling;
    const button = row.querySelector(".dash-toggle");
    row.classList.toggle("is-open", open);
    if (detail) detail.hidden = !open;
    if (button) {
      button.setAttribute("aria-expanded", String(open));
      button.setAttribute("aria-label", open ? "Hide details" : "Show details");
    }
  }

  function setupTable() {
    const table = document.getElementById("visitTable");
    if (!table) return;
    const rows = Array.from(table.querySelectorAll(".dash-row"));
    const search = document.getElementById("visitSearch");
    const noMatch = document.getElementById("visitNoMatch");
    const count = document.getElementById("visitCount");
    const countText = count ? count.textContent.trim() : "";
    const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
    let source = "all";

    table.addEventListener("click", (event) => {
      const row = event.target.closest(".dash-row");
      if (!row || event.target.closest("a")) return;
      if (window.getSelection && String(window.getSelection()).length) return;
      setExpanded(row, !row.classList.contains("is-open"));
    });

    function apply() {
      const query = (search ? search.value : "").trim().toLowerCase();
      let shown = 0;
      rows.forEach((row) => {
        const matches =
          (source === "all" || row.dataset.source === source) &&
          (!query || row.dataset.search.includes(query));
        row.hidden = !matches;
        if (!matches) setExpanded(row, false);
        if (matches) shown += 1;
      });
      if (noMatch) noMatch.hidden = shown !== 0;
      if (count) {
        const filtered = query || source !== "all";
        count.textContent = filtered
          ? "Showing " + shown + " of " + rows.length + " recent visits"
          : countText;
      }
    }

    if (search) search.addEventListener("input", apply);
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        source = button.dataset.filter;
        filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
        apply();
      });
    });
  }

  window.addEventListener("DOMContentLoaded", () => {
    localizeTimes();
    setupTable();
    setInterval(localizeTimes, 60000);
  });
})();
