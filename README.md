# ⚡ RepoPulse — GitHub Repository Intelligence

**Explore GitHub developers. Discover repositories. Analyze open-source activity.**

RepoPulse is a lightweight GitHub analytics dashboard built using HTML, CSS, and JavaScript. It integrates with the GitHub REST API to retrieve and display real-time public GitHub profile and repository information.

Users can search for any GitHub username and explore their public profile, repositories, followers, programming languages, stars, and forks through a clean, responsive dashboard.

## 🌐 Live Demo

[Visit RepoPulse](https://anaydeshpande1749.github.io/RepoPulse/)

## ✨ Features

- **GitHub Profile Search:** Search GitHub users by username.
- **Profile Overview:** View profile picture, name, bio, location, website, and account creation date.
- **Developer Statistics:** View public repositories, followers, following, and public gists.
- **Repository Explorer:** Browse public repositories owned by a developer.
- **Repository Statistics:** View stars, forks, primary programming language, and last updated date.
- **Language Overview:** Explore the most frequently used primary repository languages.
- **Repository Search:** Filter repositories by name, description, or language.
- **Sorting:** Sort repositories by stars, forks, name, or recent updates.
- **Load More:** Browse additional repositories.
- **Responsive Design:** Works across desktop and mobile devices.
- **Error Handling:** Handles invalid usernames, API errors, and rate limits.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and responsive UI |
| JavaScript | Application logic and API integration |
| GitHub REST API | Fetching GitHub profile and repository data |

## 🔗 GitHub API Integration

RepoPulse uses the official GitHub REST API to retrieve public GitHub information.

**Endpoints used:**

| Endpoint | Purpose |
|---|---|
| `GET /users/{username}` | Retrieve GitHub user profile |
| `GET /users/{username}/repos` | Retrieve public repositories |

The application uses JavaScript's native `fetch()` method to make HTTP requests and dynamically renders the returned JSON data.

Official documentation: https://docs.github.com/en/rest

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/anaydeshpande1749/RepoPulse.git
```

### 2. Navigate to the project directory

```bash
cd RepoPulse
```

### 3. Run the application

Open `index.html` using VS Code Live Server or any local static web server.

No backend server, database, or framework installation is required.

## 📁 Project Structure

```text
RepoPulse/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## ⚙️ How It Works

1. A user enters a GitHub username.
2. JavaScript sends requests to the GitHub REST API.
3. The API returns profile and repository information in JSON format.
4. RepoPulse processes the response.
5. The dashboard dynamically displays the retrieved information.
6. Users can search, filter, and sort repositories.

## ⚠️ API Limitations

- RepoPulse currently accesses public GitHub information without authentication.
- GitHub's unauthenticated REST API limit is generally 60 requests per hour per IP address.
- The initial repository request retrieves up to 100 repositories.
- Language statistics represent primary repository languages, not detailed code distribution.
- Private repositories and private account information are not accessible.

## 🔒 Privacy

RepoPulse does not request GitHub passwords or store user credentials. It retrieves publicly available GitHub information through the official GitHub REST API.

## 🎯 Project Objective

The objective of RepoPulse is to demonstrate practical integration with the GitHub REST API while building a simple developer-focused analytics tool.

This project was developed as an exploration of API integration, asynchronous JavaScript, HTTP requests, JSON data handling, and responsive web development.

## 👨‍💻 Author

**Anay Deshpande**

GitHub: https://github.com/anaydeshpande1749

---

Built with ❤️ using HTML, CSS, JavaScript, and the GitHub REST API.
