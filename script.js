/* ==================================================
   Configuration
================================================== */

const GITHUB_USERNAME = "matteocalamai";


/* ==================================================
   Theme
================================================== */

const toggleButton = document.getElementById("theme-toggle");
const root = document.documentElement;

const savedTheme = localStorage.getItem("theme");

const preferredTheme =
    savedTheme ||
    (
        window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light"
    );

applyTheme(preferredTheme);


toggleButton.addEventListener("click", () => {

    const currentTheme =
        root.getAttribute("data-theme");

    const newTheme =
        currentTheme === "dark"
            ? "light"
            : "dark";

    applyTheme(newTheme);
});


function applyTheme(theme) {

    root.setAttribute(
        "data-theme",
        theme
    );

    localStorage.setItem(
        "theme",
        theme
    );
}


/* ==================================================
   Age
================================================== */

(function calculateAge() {

    const element =
        document.getElementById("age-decimal");

    if (!element) return;


    function updateAge() {

        const now = new Date();

        // Mezzanotte del 14 dicembre in Italia (UTC+1)
        const birthday = year =>
            Date.UTC(year, 11, 13, 23);

        const birthYear = 2006;

        let lastYear = now.getUTCFullYear();

        if (now.getTime() < birthday(lastYear)) lastYear--;

        const last = birthday(lastYear);
        const next = birthday(lastYear + 1);

        const age =
            lastYear - birthYear +
            (now.getTime() - last) / (next - last);


        element.textContent =
            age.toLocaleString("it-IT", {
                minimumFractionDigits: 12,
                maximumFractionDigits: 12
            });
    }


    updateAge();

    setInterval(
        updateAge,
        50
    );

})();


/* ==================================================
   GitHub Projects
================================================== */

async function loadProjects() {

    const container =
        document.getElementById("projects");

    if (!container) return;


    try {

        const response = await fetch(
            `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&direction=desc&per_page=100`
        );


        if (!response.ok) {
            throw new Error(
                `GitHub API returned ${response.status}`
            );
        }


        const repositories =
            await response.json();


        /*
          Show ALL public repositories.

          GitHub returns them ordered by the
          "updated" date because of the API
          parameters above.
        */

        if (repositories.length === 0) {

            container.innerHTML = `
        <p class="projects-empty">
          No public projects yet.
        </p>
      `;

            return;
        }


        container.innerHTML =
            repositories
                .map(createProjectCard)
                .join("");


    } catch (error) {

        console.error(
            "Unable to load GitHub projects:",
            error
        );


        container.innerHTML = `
      <p class="projects-error">
        Unable to load projects.
      </p>
    `;
    }
}


/* ==================================================
   Project card
================================================== */

function createProjectCard(repository) {

    const name =
        escapeHtml(repository.name);


    const description =
        repository.description
            ? escapeHtml(repository.description)
            : "";


    const language =
        repository.language
            ? escapeHtml(repository.language)
            : "";


    const stars =
        repository.stargazers_count > 0
            ? `
        <span class="project-stars">
          ★ ${repository.stargazers_count}
        </span>
      `
            : "";


    const descriptionHTML =
        description
            ? `
        <p class="project-description">
          ${description}
        </p>
      `
            : "";


    const languageHTML =
        language
            ? `
        <span class="project-language">
          ${language}
        </span>
      `
            : "";


    return `
    <a
      class="project-card"
      href="${repository.html_url}"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Open ${name} on GitHub"
    >

      <div class="project-header">

        <h3 class="project-title">
          ${name}
        </h3>

        <svg
          class="project-arrow"
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M7 17 17 7" />
          <path d="M7 7h10v10" />
        </svg>

      </div>

      ${descriptionHTML}

      <div class="project-meta">
        ${languageHTML}
        ${stars}
      </div>

    </a>
  `;
}


/* ==================================================
   Security
================================================== */

function escapeHtml(value) {

    const element =
        document.createElement("div");

    element.textContent = value;

    return element.innerHTML;
}


/* ==================================================
   Start
================================================== */

loadProjects();