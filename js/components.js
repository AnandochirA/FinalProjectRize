/* ==========================================================================
   components.js — Shared page layout for CampusHub (no framework needed)
   --------------------------------------------------------------------------
   The navbar and footer used to be copied into all five HTML pages, so every
   change had to be made five times. They are now defined once here as two
   small Web Components (native "custom elements"):

     <site-header page="events"></site-header>
     <site-footer page="events"></site-footer>

   The `page` attribute marks the current nav link as active and picks the
   footer credit line for that page.

   This file is loaded in each page's <head> (before the <body> is parsed),
   so the elements are defined before the browser reaches them. That means
   the header and footer are built straight away, with no flash of a page
   without navigation, and it works from file:// too (nothing is fetched).
   ========================================================================== */

/* --------------------------------------------------------------------------
   Theme: apply the saved (or system) color theme before the page paints.
   This used to be an inline <script> repeated in every page's <head>.
   Uses the same "campushub.theme" key as STORAGE_KEYS.theme in main.js.
   -------------------------------------------------------------------------- */
(function applySavedTheme() {
  try {
    const saved = JSON.parse(localStorage.getItem("campushub.theme"));
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.setAttribute("data-bs-theme", saved || (prefersDark ? "dark" : "light"));
  } catch (e) {
    /* storage unavailable: keep the light theme from the <html> tag */
  }
})();

/* --------------------------------------------------------------------------
   Navigation links: the single source of truth for the main menu.
   To add a page, add one line here and it appears on every page.
   -------------------------------------------------------------------------- */
const NAV_LINKS = [
  { page: "home",        href: "index.html",       icon: "bi-house-door",     label: "Home" },
  { page: "events",      href: "events.html",      icon: "bi-calendar-event", label: "Events" },
  { page: "dining",      href: "dining.html",      icon: "bi-cup-hot",        label: "Dining" },
  { page: "map",         href: "map.html",         icon: "bi-map",            label: "Campus Map" },
  { page: "marketplace", href: "marketplace.html", icon: "bi-shop",           label: "Exchange" }
];

/** Footer credit line for each page (data sources / safety tip). */
const FOOTER_CREDITS = {
  home: `Live data: <a href="https://open-meteo.com/">Open-Meteo</a>,
         <a href="https://date.nager.at/">Nager.Date</a>,
         <a href="https://www.themealdb.com/">TheMealDB</a>,
         <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>`,
  events: `Holiday data from <a href="https://date.nager.at/">Nager.Date</a>.`,
  dining: `Recipes and photos from <a href="https://www.themealdb.com/">TheMealDB</a>.`,
  map: `Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors ·
        Map library: <a href="https://leafletjs.com/">Leaflet</a>.`,
  marketplace: `Stay safe: meet in public places like the Student Union.`
};

/* --------------------------------------------------------------------------
   <site-header page="…">
   Renders the skip link + Bootstrap navbar. The navbar's collapse button
   still works because Bootstrap listens for data-bs-toggle clicks on the
   whole document. The dark-mode button is wired up by initThemeToggle()
   in main.js, exactly as before.
   -------------------------------------------------------------------------- */
class SiteHeader extends HTMLElement {
  connectedCallback() {
    // connectedCallback runs again if the element is ever moved; only build once.
    if (this.rendered) return;
    this.rendered = true;

    const current = this.getAttribute("page");

    const links = NAV_LINKS.map((link) => {
      const isCurrent = link.page === current;
      return `
        <li class="nav-item">
          <a class="nav-link${isCurrent ? " active" : ""}" href="${link.href}"${isCurrent ? ' aria-current="page"' : ""}>
            <i class="bi ${link.icon}" aria-hidden="true"></i> ${link.label}
          </a>
        </li>`;
    }).join("");

    this.innerHTML = `
      <a class="visually-hidden-focusable skip-link" href="#main">Skip to main content</a>
      <header>
        <nav class="navbar navbar-expand-lg navbar-dark bg-brand" aria-label="Main navigation">
          <div class="container">
            <a class="navbar-brand d-flex align-items-center gap-2" href="index.html">
              <img src="assets/img/logo.svg" alt="" width="34" height="34">
              <span>CampusHub</span>
            </a>
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav"
                    aria-controls="mainNav" aria-expanded="false" aria-label="Toggle navigation">
              <span class="navbar-toggler-icon"></span>
            </button>
            <div class="collapse navbar-collapse" id="mainNav">
              <ul class="navbar-nav ms-auto gap-lg-1">${links}</ul>
              <button id="themeToggle" class="btn btn-outline-light btn-sm ms-lg-3 my-2 my-lg-0" type="button" aria-pressed="false">
                <i class="bi bi-moon-stars" aria-hidden="true"></i><span class="ms-1">Dark mode</span>
              </button>
            </div>
          </div>
        </nav>
      </header>`;
  }
}

/* --------------------------------------------------------------------------
   <site-footer page="…">
   Renders the footer with the current year and the page's credit line.
   -------------------------------------------------------------------------- */
class SiteFooter extends HTMLElement {
  connectedCallback() {
    if (this.rendered) return;
    this.rendered = true;

    const credits = FOOTER_CREDITS[this.getAttribute("page")] || FOOTER_CREDITS.home;

    this.innerHTML = `
      <footer class="site-footer mt-5 py-4">
        <div class="container d-flex flex-column flex-md-row justify-content-between gap-2">
          <p class="mb-0">&copy; ${new Date().getFullYear()} CampusHub · Built for students.</p>
          <p class="mb-0 small">${credits}</p>
        </div>
      </footer>`;
  }
}

// Register the elements. Custom element names must contain a hyphen.
customElements.define("site-header", SiteHeader);
customElements.define("site-footer", SiteFooter);
