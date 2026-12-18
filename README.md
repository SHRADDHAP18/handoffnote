# HandoffNote

A MERN app for handing over your work before you go on leave. List what's pending, see what you forgot to document, and share one read-only link with your team.

## The problem
When someone goes on leave, context lives in their head and in scattered chats. Teammates find out a task had no owner or was blocked only after something breaks.

## Features
- Email/password auth (JWT + bcrypt)
- Create and delete handoffs with leave dates
- Add, edit and delete tasks: owner, status, priority, due date, next step, blocker, links
- **Readiness score** that flags open tasks with no owner, next step or due date
- Publish a read-only link (no login needed) and revoke it at any time
- Shared view shows blocked tasks first, then by priority

## Technologies
MongoDB, Mongoose, Express 5, React 18, Node.js, Vite, React Router, Zod, Jest, Supertest

## Architecture
```text
React (Vite)  ->  /api  ->  routes -> middleware (auth, Zod validation)
                              -> controllers -> Mongoose -> MongoDB
                                     -> services/readiness.js (pure logic)

client/src/   api, components, pages, context
server/src/   config, models, routes, controllers, middleware, services, validators
server/tests/ unit + API integration tests
```

### API
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/register, /api/auth/login | No | Get a token |
| GET, POST | /api/handoffs | Yes | List / create |
| GET, PATCH, DELETE | /api/handoffs/:id | Yes | Read / update / delete |
| POST, DELETE | /api/handoffs/:id/publish | Yes | Publish / revoke link |
| POST | /api/handoffs/:id/tasks | Yes | Add a task |
| PATCH, DELETE | /api/tasks/:id | Yes | Edit / delete a task |
| GET | /api/public/:shareToken | No | Read a published handoff |

## Setup
Requires Node.js 20+ and MongoDB (local or a free Atlas cluster).

```bash
# Terminal 1: backend
cd server
npm install
cp .env.example .env    # set MONGO_URI and JWT_SECRET
npm run dev             # http://localhost:5000

# Terminal 2: frontend
cd client
npm install
npm run dev             # open http://localhost:5173
```

On macOS, port 5000 may be taken by AirPlay. If so, change `PORT` in `server/.env` and the proxy target in `client/vite.config.js`.

## Tests
With MongoDB running locally:
```bash
cd server
npm test
```
15 tests covering the readiness score, auth, ownership checks, validation, share-link revocation and cascade delete. They use (and reset) a separate `handoffnote_test` database. Set `TEST_MONGO_URI` to override; never point it at real data.

## Screenshots
![Dashboard](screenshots/dashboard.png)
![Handoff with readiness score](screenshots/handoff.png)
![Shared read-only view](screenshots/shared-view.png)

## Known limitations
- JWT is kept in localStorage, which is exposed to XSS. An httpOnly cookie with CSRF protection would be safer.
- No rate limiting on login or register.
- No password reset or email verification. Registration reveals whether an email is taken.
- Task owner is free text and is not linked to a user account.
- No pagination; the dashboard loads tasks per handoff (N+1 queries).
- Cascade delete is not wrapped in a transaction.
- Anyone who has an active share link can read that handoff. Links don't expire automatically.

## AI development experience (Code0)

## AI development experience (Code0)

### 1. Category field and 30-day share-link expiry
- **Prompt:** Asked Code0 to add a `category` field to tasks (model, validation, form, card) and make share links expire after 30 days.
- **What Code0 did:** Asked whether to create a DB migration. I told it MongoDB needs none. It then edited Task.js, schemas.js, TaskForm.jsx, TaskCard.jsx, Handoff.js, handoffs.js, HandoffPage.jsx and api.test.js. Several edits failed with "no match", and it re-read the files and retried. One edit corrupted `getPublic()`, and it noticed and repaired it.
- **What I verified or changed:** [Category had no enum validation, so I added one. The "Generate new link" button didn't refresh the page and showed for drafts, so I replaced it. I ran `npm test` and got X passing, then tested the share link manually.]
- **Outcome:** [Categories persist after refresh, links expire after 30 days, and an expired link returns 404.]###

### 2. Understanding the request flow for creating a task
- **Prompt:** Asked Code0 to trace `POST /api/handoffs/:id/tasks` through routes/index.js, middleware/auth.js, middleware/validate.js, controllers/tasks.js and models/Task.js, explained for a beginner, without reading `.env`.
- **What Code0 did:** My first attempt got only a generic "router → controller → service → model" answer, because Code0 couldn't see the repository. After I opened the correct project folder and listed the files explicitly, it traced the real path: `requireAuth` → Zod `validate(taskSchema)` → `tasks.create` (ownership check, blocker rule) → `Task.create` → central `errorHandler`, with a flow diagram.
- **What I verified or changed:** I compared its answer with the code and found these differences: [confirm each by opening the file]
  - It showed `links` as `z.string().url()`. The actual schema also rejects non-http(s) links, so `javascript:` is blocked.
  - It said validation "applies defaults". `taskSchema` has no defaults on purpose, so a PATCH can't overwrite fields. Defaults come from the Mongoose model.
  - It said enums restrict values "at database level". Mongoose validates them in the application, and MongoDB doesn't enforce them.
  - The `app.js` snippet listed `app.use('/api', routes)` before `express.json()`. In the real file the order is reversed, and that order matters.
  - It correctly found there's no service layer in this path (only `readiness.js` exists elsewhere).
- **Outcome:** I can now explain each step from the request to the database, and I know which parts of the AI's summary were simplified or wrong.


