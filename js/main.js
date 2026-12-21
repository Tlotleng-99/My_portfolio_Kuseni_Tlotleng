/* ==========================================================
   Kuseni Tlotleng: portfolio scripts
   1. Light/dark theme toggle (remembers your choice)
   2. Mobile menu
   3. Highlight the nav link for the section you are viewing
   4. Load your latest public repositories from GitHub
   5. Footer year
   ========================================================== */

(function () {
  "use strict";

  var GITHUB_USER = "Tlotleng-99";
 var MAX_REPOS = 3;

  // Repositories to hide from Latest on GitHub
  var excludedRepos = [
    "kasi-coding",
    "my-portfolio-kuseni-tlotleng",
    "tlotleng-99"
  ];

  /* ---------- 1. Theme ---------- */

  var root = document.documentElement;
  var themeBtn = document.getElementById("theme-toggle");
  var STORAGE_KEY = "portfolio-theme";

  function readSavedTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function saveTheme(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch (e) {
      // Storage may be blocked
    }
  }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);

    if (themeBtn) {
      themeBtn.setAttribute(
        "aria-label",
        theme === "dark"
          ? "Switch to light theme"
          : "Switch to dark theme"
      );
    }
  }

  applyTheme(readSavedTheme() === "light" ? "light" : "dark");

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next =
        root.getAttribute("data-theme") === "dark"
          ? "light"
          : "dark";

      applyTheme(next);
      saveTheme(next);
    });
  }

  /* ---------- 2. Mobile menu ---------- */

  var menuBtn = document.getElementById("menu-toggle");
  var nav = document.getElementById("site-nav");

  function setMenu(open) {
    if (!menuBtn || !nav) return;

    nav.classList.toggle("nav--open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute(
      "aria-label",
      open ? "Close menu" : "Open menu"
    );
  }

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", function () {
      setMenu(!nav.classList.contains("nav--open"));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });
  }

  /* ---------- 3. Active nav link ---------- */

  var links = Array.prototype.slice.call(
    document.querySelectorAll(".nav__link")
  );

  var sections = links
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  function setActive(id) {
    links.forEach(function (link) {
      link.classList.toggle(
        "is-active",
        link.getAttribute("href") === "#" + id
      );
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      {
        rootMargin: "-45% 0px -50% 0px",
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  setActive("home");

  /* ---------- 4. GitHub repositories ---------- */

  var repoList = document.getElementById("repo-list");

  function el(tag, className, text) {
    var node = document.createElement(tag);

    if (className) node.className = className;
    if (text) node.textContent = text;

    return node;
  }

  function formatDate(iso) {
    var d = new Date(iso);

    if (isNaN(d.getTime())) return "";

    return d.toLocaleDateString("en-ZA", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  }

  function showStatus(message) {
    repoList.textContent = "";

    var p = el("p", "repos__status", message);
    repoList.appendChild(p);
  }

  function renderRepos(repos) {
    repoList.textContent = "";

    repos.forEach(function (repo) {
      var card = el("a", "repo");

      card.href = repo.html_url;
      card.target = "_blank";
      card.rel = "noopener noreferrer";

      card.appendChild(
        el("span", "repo__name", repo.name)
      );

      card.appendChild(
        el(
          "span",
          "repo__desc",
          repo.description || "No description yet."
        )
      );

      var meta = el("span", "repo__meta");

      if (repo.language) {
        meta.appendChild(el("span", "", repo.language));
      }

      meta.appendChild(
        el(
          "span",
          "",
          "Updated " + formatDate(repo.pushed_at || repo.updated_at)
        )
      );

      card.appendChild(meta);
      repoList.appendChild(card);
    });
  }

  if (repoList) {
    var url =
      "https://api.github.com/users/" + GITHUB_USER +
      "/repos?sort=pushed&direction=desc&per_page=30";

    fetch(url, {
      headers: {
        Accept: "application/vnd.github+json"
      }
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("GitHub responded with " + response.status);
        }

        return response.json();
      })
      .then(function (repos) {
        var selectedRepos = [
  "safeguard",
  "cloudlink-serverless",
  "devpath",
  "robot-world"
];

var selectedRepos = [
  "safeguard",
  "cloudlink-serverless",
  "devpath"
];

var visible = repos
  .filter(function (r) {
    return !r.fork &&
      selectedRepos.includes(r.name.toLowerCase());
  })
  
  .slice(0, MAX_REPOS);

        if (!visible.length) {
          showStatus("No public repositories to show yet.");
        } else {
          renderRepos(visible);
        }
      })
      .catch(function () {
        showStatus(
          "Could not load repositories right now. " +
          "You can see them on my GitHub profile."
        );
      });
  }

  /* ---------- Skill logo fallback ---------- */

  // Show skill initials if a logo fails to load.
  Array.prototype.forEach.call(
    document.querySelectorAll(".skill__tile img"),
    function (img) {
      img.addEventListener("error", function () {
        var tile = img.parentNode;
        var label = tile.parentNode.querySelector(".skill__label");

        tile.classList.add("skill__tile--glyph");
        tile.textContent = label ? label.textContent.slice(0, 2) : "";
      });
    }
  );

  /* ---------- 5. Footer year ---------- */

  var year = document.getElementById("year");

  if (year) {
    year.textContent = String(new Date().getFullYear());
  }

})();