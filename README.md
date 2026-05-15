# GitRank — GitHub Repository Popularity Ranker

A fullstack application that lets you search GitHub repositories by language and creation date, then ranks them using a custom popularity score based on stars, forks, and how recently they were updated.

Built with Node.js, TypeScript, React 19, and Express — as a coding challenge for Redcare Pharmacy.

---

## What it does

You pick a programming language and a date range, and GitRank fetches the most relevant repositories from GitHub and scores each one. Instead of just sorting by stars (which always surfaces the same well-known repos), the scoring algorithm weighs three signals together:

- **Stars** — how much the community likes it
- **Forks** — how actively people are building on top of it
- **Recency** — whether it's still being maintained

Each score is broken down visually so you can see exactly why a repository ranked where it did.

---

## Tech stack

**Backend**
- Node.js with TypeScript (strict mode)
- Express.js for the API
- Zod for request validation
- Axios for GitHub API requests
- In-memory caching with a 5-minute TTL
- Jest + Supertest for testing

**Frontend**
- React 19 with TypeScript
- Vite 5 for the dev server and build
- Plain CSS with custom design tokens
- Vitest + React Testing Library for testing


---

## Getting started

### Prerequisites

- Node.js 20 or higher
- npm 9 or higher
- A GitHub Personal Access Token (optional but recommended — without one you'll hit GitHub's rate limit of 10 requests per minute)

To create a token: GitHub → Settings → Developer settings → Personal access tokens → Generate new token. No special scopes needed, just the default read access.

### 1. Clone the repo

```bash
git clone https://github.com/your-username/github-ranker.git
cd github-ranker
```

### 2. Set up the backend

```bash
cd backend
cp .env.example .env
```

Open `.env` and fill in your token:

```
PORT=3001
GITHUB_TOKEN=ghp_your_token_here
CORS_ORIGIN=http://localhost:5173
```

Then install and start:

```bash
npm install
npm run dev
```

The API will be running at `http://localhost:3001`.

### 3. Set up the frontend

Open a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The app will be running at `http://localhost:5173`. The Vite dev server automatically proxies `/api` requests to the backend so you don't need to configure anything else.

---

## Running the tests

**Backend:**
```bash
cd backend
npm test
```

This runs the full test suite with coverage — unit tests for the scoring algorithm and cache logic, plus integration tests for all API endpoints.

**Frontend:**
```bash
cd frontend
npm test
```

Component tests using React Testing Library covering the main user flows — empty state, loading, results rendering, and error handling.

---

## API reference

### `GET /api/repos`

Fetches and ranks GitHub repositories based on the given filters.

**Example request:**
```
GET /api/repos?language=typescript&createdAfter=2020-01-01&perPage=20
```

**Example response:**
```json
{
  "repos": [
    {
      "id": 123456,
      "fullName": "microsoft/TypeScript",
      "url": "https://github.com/microsoft/TypeScript",
      "description": "TypeScript is a superset of JavaScript.",
      "stars": 98000,
      "forks": 12000,
      "score": 94,
      "scoreBreakdown": {
        "starsComponent": 49.8,
        "forksComponent": 24.1,
        "recencyComponent": 19.6
      }
    }
  ],
  "totalCount": 84210,
  "fetchedAt": "2025-01-15T14:23:00.000Z"
}
```

### `GET /health`

Returns `{ "status": "ok" }` — useful for Docker health checks.

---

## Running with Docker

Make sure Docker and Docker Compose are installed, then from the project root:

```bash
GITHUB_TOKEN=ghp_your_token_here docker-compose up --build
```

- Frontend: `http://localhost:80`
- Backend: `http://localhost:3001`

To stop: `Ctrl+C`, then `docker-compose down`.

---

## License

MIT