
const API = "https://api.github.com";

const searchForm = document.getElementById("searchForm");
const usernameInput = document.getElementById("username");
const searchButton = document.getElementById("searchButton");

const statusBox = document.getElementById("status");
const dashboard = document.getElementById("dashboard");
const repositoriesContainer = document.getElementById("repositories");

const repoSearch = document.getElementById("repoSearch");
const sortRepos = document.getElementById("sortRepos");
const loadMoreButton = document.getElementById("loadMore");

let allRepos = [];
let visibleCount = 8;

const PAGE_SIZE = 8;

// ------------------------------
// API REQUEST
// ------------------------------

async function githubFetch(endpoint) {

    const response = await fetch(`${API}${endpoint}`, {
        headers: {
            Accept: "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28"
        }
    });

    if (response.status === 404) {
        throw new Error("GitHub user not found. Check the username.");
    }

    if (response.status === 403 || response.status === 429) {
        const remaining = response.headers.get("x-ratelimit-remaining");

        if (remaining === "0") {
            throw new Error(
                "GitHub API rate limit reached. Please try again later."
            );
        }

        throw new Error(
            "GitHub API request was blocked or rate limited. Try again later."
        );
    }

    if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status}`);
    }

    return response.json();
}

// ------------------------------
// SEARCH USER
// ------------------------------

searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    searchUser();
});

async function searchUser() {

    const username = usernameInput.value.trim();

    if (!username) {
        showStatus("Please enter a GitHub username.", "error");
        return;
    }

    dashboard.hidden = true;
    repositoriesContainer.replaceChildren();

    setLoading(true);
    showStatus("Fetching GitHub data...", "loading");

    try {

        const safeUsername = encodeURIComponent(username);

        // Fetch profile and repositories together
        const [user, repos] = await Promise.all([

            githubFetch(`/users/${safeUsername}`),

            githubFetch(
                `/users/${safeUsername}/repos?sort=updated&direction=desc&per_page=100&type=owner`
            )

        ]);

        allRepos = repos;
        visibleCount = PAGE_SIZE;

        displayProfile(user);
        displayStats(user);
        displayLanguages(repos);
        renderRepositories();

        dashboard.hidden = false;

        showStatus(
            `Successfully loaded ${user.login}'s GitHub profile.`,
            "success"
        );

        // Scroll to dashboard
        dashboard.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {

        showStatus(error.message, "error");

    } finally {

        setLoading(false);

    }
}

// ------------------------------
// DISPLAY PROFILE
// ------------------------------

function displayProfile(user) {

    document.getElementById("avatar").src = user.avatar_url;

    document.getElementById("name").textContent =
        user.name || user.login;

    const usernameLink = document.getElementById("usernameLink");

    usernameLink.textContent = `@${user.login}`;
    usernameLink.href = user.html_url;

    document.getElementById("bio").textContent =
        user.bio || "This developer hasn't added a bio yet.";

    document.getElementById("location").textContent =
        user.location ? `📍 ${user.location}` : "";

    const blog = document.getElementById("blog");

    if (user.blog) {

        let blogUrl = user.blog.trim();

        if (!/^https?:\/\//i.test(blogUrl)) {
            blogUrl = `https://${blogUrl}`;
        }

        try {
            const parsed = new URL(blogUrl);

            if (parsed.protocol === "http:" || parsed.protocol === "https:") {
                blog.href = parsed.href;
                blog.textContent = "🌐 Website";
                blog.hidden = false;
            } else {
                blog.hidden = true;
            }
        } catch {
            blog.hidden = true;
        }

    } else {

        blog.hidden = true;

    }

    document.getElementById("joined").textContent =
        `📅 Joined ${new Date(user.created_at).toLocaleDateString(
            "en-US",
            { month: "short", year: "numeric" }
        )}`;

    const profileLink = document.getElementById("profileLink");

    profileLink.href = user.html_url;
}

// ------------------------------
// DISPLAY STATISTICS
// ------------------------------

function displayStats(user) {

    document.getElementById("repoCount").textContent =
        Number(user.public_repos).toLocaleString();

    document.getElementById("followers").textContent =
        Number(user.followers).toLocaleString();

    document.getElementById("following").textContent =
        Number(user.following).toLocaleString();

    document.getElementById("gists").textContent =
        Number(user.public_gists).toLocaleString();

}

// ------------------------------
// PROGRAMMING LANGUAGES
// ------------------------------

function displayLanguages(repos) {

    const container = document.getElementById("languages");

    container.replaceChildren();

    const languageCounts = {};

    repos.forEach(repo => {

        if (repo.language) {

            languageCounts[repo.language] =
                (languageCounts[repo.language] || 0) + 1;

        }

    });

    const languages = Object.entries(languageCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8);

    if (languages.length === 0) {

        const message = document.createElement("p");
        message.textContent = "No programming language data available.";
        message.className = "empty-state";

        container.appendChild(message);
        return;

    }

    languages.forEach(([language, count]) => {

        const card = document.createElement("div");
        card.className = "language-card";

        const name = document.createElement("span");
        name.textContent = `💻 ${language}`;

        const total = document.createElement("strong");
        total.textContent = `${count} repositories`;

        card.append(name, total);
        container.appendChild(card);

    });

}

// ------------------------------
// REPOSITORY CARD
// ------------------------------

function createRepoCard(repo) {

    const card = document.createElement("article");
    card.className = "repo";

    const title = document.createElement("h3");

    const link = document.createElement("a");

    link.textContent = repo.name;
    link.href = repo.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";

    title.appendChild(link);

    const description = document.createElement("p");

    description.className = "repo-description";

    description.textContent =
        repo.description || "No description provided.";

    const stats = document.createElement("div");
    stats.className = "repo-stats";

    const stars = document.createElement("span");
    stars.textContent = `⭐ ${repo.stargazers_count.toLocaleString()}`;

    const forks = document.createElement("span");
    forks.textContent = `🍴 ${repo.forks_count.toLocaleString()}`;

    const language = document.createElement("span");
    language.className = "repo-language";

    language.textContent = `● ${repo.language || "Not specified"}`;

    stats.append(stars, forks, language);

    const date = document.createElement("p");
    date.className = "repo-date";

    date.textContent =
        `Updated ${formatDate(repo.updated_at)}`;

    card.append(title, description, stats, date);

    return card;

}

// ------------------------------
// FORMAT DATE
// ------------------------------

function formatDate(dateString) {

    return new Date(dateString).toLocaleDateString(
        "en-US",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );

}

// ------------------------------
// SORT AND FILTER REPOSITORIES
// ------------------------------

function getFilteredRepos() {

    const query = repoSearch.value.trim().toLowerCase();

    const sortBy = sortRepos.value;

    let filtered = allRepos.filter(repo => {

        return (
            repo.name.toLowerCase().includes(query) ||
            (repo.description || "").toLowerCase().includes(query) ||
            (repo.language || "").toLowerCase().includes(query)
        );

    });

    if (sortBy === "stars") {

        filtered.sort(
            (a, b) => b.stargazers_count - a.stargazers_count
        );

    } else if (sortBy === "forks") {

        filtered.sort(
            (a, b) => b.forks_count - a.forks_count
        );

    } else if (sortBy === "name") {

        filtered.sort(
            (a, b) => a.name.localeCompare(b.name)
        );

    } else {

        filtered.sort(
            (a, b) => new Date(b.updated_at) - new Date(a.updated_at)
        );

    }

    return filtered;

}

// ------------------------------
// RENDER REPOSITORIES
// ------------------------------

function renderRepositories() {

    const filteredRepos = getFilteredRepos();

    repositoriesContainer.replaceChildren();

    document.getElementById("repoSubtitle").textContent =
        `${filteredRepos.length} repositories found`;

    const visibleRepos = filteredRepos.slice(0, visibleCount);

    visibleRepos.forEach(repo => {

        repositoriesContainer.appendChild(
            createRepoCard(repo)
        );

    });

    document.getElementById("emptyRepos").hidden =
        filteredRepos.length !== 0;

    loadMoreButton.hidden =
        visibleCount >= filteredRepos.length;

}

// ------------------------------
// SEARCH AND SORT EVENTS
// ------------------------------

repoSearch.addEventListener("input", () => {

    visibleCount = PAGE_SIZE;
    renderRepositories();

});

sortRepos.addEventListener("change", () => {

    visibleCount = PAGE_SIZE;
    renderRepositories();

});

loadMoreButton.addEventListener("click", () => {

    visibleCount += PAGE_SIZE;
    renderRepositories();

});

// ------------------------------
// SUGGESTED USER BUTTONS
// ------------------------------

document.querySelectorAll(".suggestion").forEach(button => {

    button.addEventListener("click", () => {

        usernameInput.value = button.dataset.user;
        searchUser();

    });

});

// ------------------------------
// UI HELPERS
// ------------------------------

function showStatus(message, type) {

    statusBox.replaceChildren();

    statusBox.className = `status ${type}`;

    if (type === "loading") {

        const spinner = document.createElement("span");
        spinner.className = "spinner";

        statusBox.append(spinner, document.createTextNode(message));

    } else {

        statusBox.textContent = message;

    }

}

function setLoading(isLoading) {

    searchButton.disabled = isLoading;

    searchButton.textContent = isLoading
        ? "Searching..."
        : "Search →";

}
