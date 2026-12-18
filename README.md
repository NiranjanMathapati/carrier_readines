# Career Readiness and Mock Interview Platform

**Prepare Smarter. Practice Better. Become Career Ready.**
SDG 8 (Decent Work and Economic Growth), supported by SDG 4 (Quality Education).

React + Node.js + Express.js + MongoDB.

## Updating from the first version (keeps your data)
1. Stop the running app (`Ctrl+C`).
2. Unzip, then copy everything inside the new `career-readiness-platform` folder into your old one and choose **Replace the files in the destination**. Your `backend/.env` is not in the ZIP, so it stays.
3. Run `npm run setup`, then `npm run dev`.

Do **not** run `npm run seed`: it erases the database. On start-up the server adds any missing job roles, interview types, questions and demo interviewers by itself.

## 1. Run it on Windows (VS Code)

### Install once
1. **Node.js** 22 LTS or newer (22.12 minimum) from https://nodejs.org
2. **MongoDB Community Server** from https://www.mongodb.com/try/download/community
   Choose "Complete" and keep "Install MongoD as a Service" ticked, so it starts automatically.
   (Or use a free MongoDB Atlas cluster and put its connection string in `backend/.env` as `MONGO_URI`.)

### Start the project
Unzip, open the `career-readiness-platform` folder in VS Code, open a terminal (Terminal > New Terminal) and run:

```
npm run setup
npm run dev
```

Open **http://localhost:5173**. The API runs on http://localhost:5000. Stop with `Ctrl+C`.

- `setup` installs packages and creates the `.env` files (needs internet, first time only).
- Starter data loads automatically when the server starts.
- Optional: `npm run seed` **erases** the `careerready` database and adds sample students with interview history.
- Run `npm run test:startup --prefix backend` for configuration and HTTP checks. For workflow tests, set `TEST_MONGO_URI` to a dedicated test MongoDB server and `JWT_SECRET` to a test secret, then run `npm test`. The suite creates and drops a uniquely named test database.

### If something goes wrong
| Problem | Fix |
|---|---|
| `Could not connect to MongoDB` | Open Windows "Services" and start **MongoDB Server** |
| PowerShell says "running scripts is disabled" | In the terminal's dropdown choose **Command Prompt** instead |
| `EADDRINUSE` or port already in use | Close the other terminal that is still running the project |

## 2. Demo accounts
Password for every demo account: **Demo@1234**. The admin and two officers are created automatically; the sample students exist only after `npm run seed`.

| Role | Email |
|---|---|
| Sample student (seed only) | student@careerready.com |
| Admin | admin@careerready.com |
| Placement officer | officer@careerready.com |
| Second officer | rahul.officer@careerready.com |
| Other sample students (seed only) | arjun@ / sneha@ / kiran@careerready.com |

All data is made up for demonstration. Each browser tab keeps its own login, so you can show the student and officer side by side: open a **new** tab and log in there.

## 3. Five-minute demo script
1. Landing page: problem, features, SDG 8.
2. Register a new student, then log in.
3. Job roles > pick one > the dashboard updates.
4. Question bank > filter, search, save an answer, mark completed.
5. Book interview > choose **Prof. Meera Kulkarni** > submit.
6. New tab: log in as the officer > open the booking > add a room > **Confirm** > enter marks > submit.
7. Student tab: refresh > read feedback > Readiness page.
8. Admin: statistics, add a question, manage users.

## 4. Implemented features
**Authentication:** student registration, one login page for all roles, JWT, bcrypt, protected routes, role checks, logout, password change.

**Student:** profile and skill self-rating; 12 job roles with search, category filter, roadmap and projects; target role; multiple career goals (priority, deadline, skills, progress, edit, delete); 120+ question bank with answers, search, filters, bookmarks, completion and role-based recommendations; resume manager (PDF/DOCX up to 5 MB, drag and drop, preview, download, replace, delete, rule-based analysis); booking calendar with live availability, confirmation and cancellation; feedback, readiness and analytics dashboard.

**Placement officer:** assigned interviews, student profiles, confirm with venue or video link, cancel, weekly availability and leave dates, rubric evaluation with automatic total, strengths, improvements, recommendations.

**Admin:** statistics and activity, students list, add officers/admins, edit, deactivate, delete users, CRUD for job roles, questions and categories, view/confirm/cancel interviews.

## 5. Architecture
```
React (Vite) --Axios + JWT--> Express REST API --Mongoose--> MongoDB
```
Three-tier, following an MVC style.

```
backend/   config  controllers  middleware  models  routes  utils  tests  server.js
frontend/  src/    assets  components  context  hooks  layouts  pages  services
```
A request goes: route > `protect` (who are you?) > `allow` (may you?) > validation > controller > model > JSON. Errors are handled in one place.

### Collections
| Collection | References |
|---|---|
| Users | |
| StudentProfiles | User, JobRole |
| JobRoles | |
| Categories (question topics and interview types) | |
| CareerGoals | User, JobRole |
| InterviewQuestions | Category, JobRole |
| StudentAnswers | User, InterviewQuestion |
| Resumes (file details only) | User |
| Availabilities | User (officer) |
| InterviewBookings | student, officer, Category, JobRole |
| InterviewEvaluations | InterviewBooking, student, officer |
| ProgressRecords | User |
| Metas (starter data version) | |

All have created/updated timestamps. Email and USN are unique.

### API routes (all under `/api`)
| Area | Routes |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PUT /auth/password` |
| Student | `GET/PUT /students/profile`, `GET /students/analytics`, `GET /students/:id` |
| Goals | `GET/POST /goals`, `PUT/DELETE /goals/:id`, `POST /goals/select` |
| Roles | `GET/POST /roles`, `PUT/DELETE /roles/:id` |
| Categories | `GET /categories?kind=question` or `interview`, `POST /categories`, `PUT/DELETE /categories/:id` |
| Questions | `GET /questions?category&difficulty&search&view`, `POST /questions`, `PUT/DELETE /questions/:id`, `PUT /questions/:id/answer` |
| Resume | `GET/POST/DELETE /resume`, `GET /resume/file` |
| Booking | `GET /bookings/dates`, `GET /bookings/slots?date`, `GET/POST /bookings`, `GET /bookings/:id`, `PUT /bookings/:id/confirm`, `PUT /bookings/:id/cancel`, `POST /bookings/:id/evaluation` |
| Availability | `GET/PUT /availability` |
| Admin | `GET /admin/stats`, `GET/POST /admin/users`, `PUT/DELETE /admin/users/:id` |

Successful requests return the data (or a `message`); failures return `{ "message": "..." }` with a matching status code.

### Environment variables
| File | Variables |
|---|---|
| `backend/.env` | `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `DEMO_PASSWORD`, `SEED_DEMO_ACCOUNTS` |
| `frontend/.env` | `VITE_API_URL` |

## 6. Business rules (useful for viva questions)
- **Status flow:** Pending > Confirmed > Completed. Pending or Confirmed can become Cancelled.
- **Double booking:** unique database indexes on (officer, date, time) and (student, date, time) for active bookings, so even two simultaneous requests cannot both succeed.
- **Slots:** six times a day, Monday to Saturday, up to 30 days ahead, in India time. Officers choose their own days, times and leave.
- **Cancellation:** students need at least 2 hours' notice.
- **Readiness score** = interview average (35%) + question completion, 30 questions = full (25%) + self-rated skills (20%) + goal milestones (10%) + interviews completed, 5 = full (10%). It is indicative only, not a placement prediction.

## 7. Known limitations
- Resume analysis is keyword and heading matching, not AI. Scanned (image-only) resumes cannot be read, and only PDFs can be previewed in the browser.
- Uploaded resumes are saved in `backend/uploads` on this computer and are not encrypted or virus-scanned.
- The officer may evaluate any confirmed interview, even before its scheduled time, so that a live demo works.
- No email or SMS notifications, password reset, or built-in video calling (the officer pastes a meeting link).
- No limit on repeated login attempts (now rate-limited in production), and the token is kept in the browser's session storage.
- Built for running locally, with production build and deployment configuration included.

## 8. Production Deployment

### Prerequisites
- A **MongoDB Atlas** (or other hosted MongoDB) connection string for `MONGO_URI`.
- A strong random `JWT_SECRET` (do not commit `.env` files).
- Set `SEED_DEMO_ACCOUNTS=false` in production (or change `DEMO_PASSWORD` if demo accounts are enabled).

### Option A: Single-Service Node Host (Render, Railway, Fly.io)
Express serves both `/api/*` and the built React app (`frontend/dist`) when `SERVE_FRONTEND=true` (default).
- **Root Directory**: `career-readiness-platform` (if deploying from the parent repository)
- **Build Command**: `npm run build`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`
- **Environment Variables**: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=1d`, `CLIENT_URL=https://your-app-domain.com`, `SERVE_FRONTEND=true`, `SEED_DEMO_ACCOUNTS=false`

A `render.yaml` blueprint is included at the project root for Render.

### Option B: Split Hosting (Vercel Frontend + Render/Railway Backend)
1. **Backend**: Deploy `backend/` with `SERVE_FRONTEND=false`, `CLIENT_URL=https://your-frontend.vercel.app`, `MONGO_URI`, and `JWT_SECRET`.
2. **Frontend**: Deploy `frontend/` (Vite preset, output directory `dist`, `frontend/vercel.json` handles SPA rewrites) with `VITE_API_URL=https://your-backend-domain.com/api`.
