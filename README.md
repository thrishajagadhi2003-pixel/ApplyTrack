<div align="center">

# 🎯 ApplyTrack

### Smart job application tracker for students, freshers and job seekers

Keep every application, interview and follow-up in one place, so you never miss an opportunity.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens&logoColor=white)

**[Live demo](https://apply-track-flame.vercel.app)** · **[Report a bug](https://github.com/thrishajagadhi2003-pixel/ApplyTrack/issues)**

> Try it with the demo account: `demo@example.com` / `Demo@1234#`
> The server sleeps when nobody is using it, so the first login can take up to a minute.

</div>

---

## 📌 About the project

When you apply for jobs, the details end up everywhere: LinkedIn, Naukri, company websites, emails, and a spreadsheet you forget to update. Soon you cannot remember where you applied, when your interview is, or whether you sent the follow-up email.

**ApplyTrack solves this.** It is a full-stack web app where you can:

- save every job application with its status,
- schedule interviews and prepare with a checklist,
- get reminders for follow-ups,
- see simple numbers about your job search (how many interviews, which source works best).

### Who is it for?

Students, freshers and anyone who is applying to many jobs at the same time.

### Before and after

| Without ApplyTrack | With ApplyTrack |
|---|---|
| Details scattered in Excel, emails and notes | One organised dashboard |
| Forget which companies you applied to | Searchable list with status for every job |
| Miss interview dates | Interview list with date, time, mode and meeting link |
| Forget to follow up | Follow-up reminders with overdue highlighting |
| No idea what is working | Analytics: interview rate, best application source |

---

## ✨ Features

### Account and security
- Register and log in with a **strong password** (live checklist shows each rule)
- **Recovery code** shown once at sign-up, used to reset a forgotten password
- Show/hide password button, logout, protected pages
- Every user sees **only their own data**

### Dashboard
- Cards for total, applied, shortlisted, interviews, selected and rejected
- Bar chart of applications per month and a status pie chart
- Recent applications, upcoming interviews and pending follow-ups

### Applications
- Add a job with company, role, location, type, date, salary, source, status, link and notes
- **Search** by company, **filter** by status, **sort** by date
- Change the status from the table, delete with a confirmation
- The Add Application form **saves your draft**, so a refresh does not lose what you typed

### Interviews
- Schedule rounds with date, time, online/offline mode, meeting link and notes
- Upcoming and past interviews, with a **preparation checklist** you can tick off

### Follow-ups
- Add reminders with a due date
- Overdue, upcoming and completed sections

### Analytics
- Interview conversion rate and selection rate
- Monthly growth and most applied role
- Source performance table (LinkedIn vs Naukri vs referrals and more)

### Settings
- Update your name, preferred locations and preferred roles
- Change password and create a new recovery code

### Quality details
- Input validation on **both** the browser and the server
- Custom `dd/mm/yyyy` date field with sensible limits (applied dates cannot be in the future, interview and follow-up dates cannot be in the past)
- Responsive layout that works on phones

---

## 📸 Screenshots

All screenshots use a demo account with sample data.

<table>
  <tr>
    <td><img src="docs/screenshots/01-login.png" alt="Login page" /></td>
    <td><img src="docs/screenshots/02-register.png" alt="Register page with live password rules" /></td>
  </tr>
  <tr>
    <td align="center"><b>Login</b></td>
    <td align="center"><b>Register with live password rules</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/03-forget-password.png" alt="Forgot password page" /></td>
    <td><img src="docs/screenshots/03-login-demo-user.png" alt="Login with the demo account" /></td>
  </tr>
  <tr>
    <td align="center"><b>Forgot password</b></td>
    <td align="center"><b>Login with the demo account</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/05-dashboard.png" alt="Dashboard" /></td>
    <td><img src="docs/screenshots/06-applications.png" alt="My applications table" /></td>
  </tr>
  <tr>
    <td align="center"><b>Dashboard</b></td>
    <td align="center"><b>My Applications</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/07-add-applications.png" alt="Add application form" /></td>
    <td><img src="docs/screenshots/08-interviews.png" alt="Interviews with preparation checklist" /></td>
  </tr>
  <tr>
    <td align="center"><b>Add Application</b></td>
    <td align="center"><b>Interviews and checklist</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/09-schedule-interview.png" alt="Schedule an interview" /></td>
    <td><img src="docs/screenshots/10-follow-ups.png" alt="Follow-ups" /></td>
  </tr>
  <tr>
    <td align="center"><b>Schedule an interview</b></td>
    <td align="center"><b>Follow-ups</b></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/11-reminders.png" alt="Add a reminder" /></td>
    <td><img src="docs/screenshots/12-analytics.png" alt="Analytics" /></td>
  </tr>
  <tr>
    <td align="center"><b>Add a reminder</b></td>
    <td align="center"><b>Analytics</b></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/13-settings.png" alt="Settings" /></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><b>Settings</b></td>
  </tr>
</table>

---

## 🚀 How to use it

1. **Create an account** and save your recovery code somewhere safe.
2. **Add an application** each time you apply for a job.
3. **Update the status** as things move: Applied, Shortlisted, Interview, Selected or Rejected.
4. **Schedule the interview** and tick off the preparation checklist.
5. **Add a follow-up reminder** so you remember to reach out.
6. Open **Analytics** to see what is working in your job search.

---

## 🛠 Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Tailwind CSS 4, Recharts, Axios, Lucide icons |
| Backend | Node.js, Express 5, REST API |
| Database | MongoDB Atlas with Mongoose |
| Authentication | JWT, bcrypt password hashing |
| Security | Helmet, CORS, rate limiting |
| Tools | Git, GitHub, Nodemon |

### How the pieces fit

```
React app (browser)  ──HTTP + JSON──▶  Express API  ──Mongoose──▶  MongoDB Atlas
   pages, forms, charts                 auth, validation,            users, applications,
                                        business rules               interviews, reminders
```

---

## ⚙️ Getting started

### What you need
- Node.js 22 (LTS) or newer
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account

### 1. Clone the project
```bash
git clone https://github.com/thrishajagadhi2003-pixel/ApplyTrack.git
cd ApplyTrack
```

### 2. Set up the database
1. Create a free cluster on MongoDB Atlas.
2. Create a database user (use letters and numbers in the password).
3. Under **Network Access**, allow your IP address.
4. Copy the connection string and add the database name `applytrack` after the host.

### 3. Start the backend
```bash
cd server
npm install
```

Create your environment file from the example:

```bash
# Windows (PowerShell)
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

Open `.env` and fill in the values (see the table below). To generate a strong `JWT_SECRET`:

```bash
node -e "import('node:crypto').then(c => console.log(c.randomBytes(48).toString('hex')))"
```

Start the server:

```bash
npm run dev
```
You should see `MongoDB connected` and `Server running on http://localhost:5000`.

### 4. Start the frontend
Open a **second terminal**:

```bash
cd client
npm install
```

```bash
# Windows (PowerShell)
copy .env.example .env

# macOS / Linux
cp .env.example .env
```

```bash
npm run dev
```

Open **http://localhost:5173** and create an account.

### Environment variables

**`server/.env`**

| Variable | What it is |
|---|---|
| `PORT` | Port for the API (default `5000`) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Long random text used to sign login tokens (at least 32 characters) |
| `CLIENT_URL` | Address of the frontend that is allowed to call the API, for example `http://localhost:5173` |

**`client/.env`**

| Variable | What it is |
|---|---|
| `VITE_API_URL` | Address of the API, for example `http://localhost:5000/api` |

> Never upload your real `.env` files. They are listed in `.gitignore`. Only the `.env.example` files are in the repository.

---

## 🔌 API reference

Every route except register, login and password reset needs the header `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check that the API is running |
| POST | `/api/auth/register` | Create an account (returns the recovery code once) |
| POST | `/api/auth/login` | Log in |
| POST | `/api/auth/reset-with-code` | Reset a forgotten password with the recovery code |
| GET | `/api/auth/me` | Get the logged-in user |
| PUT | `/api/auth/profile` | Update name and job preferences |
| PUT | `/api/auth/password` | Change password |
| POST | `/api/auth/recovery-code` | Create a new recovery code |
| GET, POST | `/api/applications` | List and add applications |
| PUT, DELETE | `/api/applications/:id` | Update and delete an application |
| GET, POST | `/api/interviews` | List and add interviews |
| PUT, DELETE | `/api/interviews/:id` | Update (including the checklist) and delete |
| GET, POST | `/api/reminders` | List and add follow-up reminders |
| PUT, DELETE | `/api/reminders/:id` | Update and delete a reminder |

---

## 🗄 Database design

| Collection | Main fields |
|---|---|
| `users` | name, email (unique), password (hash), preferred locations and roles, recovery code (hash) |
| `applications` | userId, company, role, location, type, source, status, applied date, salary, job link, description, notes |
| `interviews` | userId, company, round, date, time, mode, meeting link, notes, checklist |
| `reminders` | userId, title, company, due date, completed flag |

Every record carries the `userId` of its owner.

---

## 📁 Project structure

```
ApplyTrack
├── client                 React app
│   └── src
│       ├── components     Reusable pieces (sidebar, fields, cards)
│       ├── context        Login state and shared data
│       ├── layouts        Page layouts
│       ├── pages          One file per screen
│       ├── services       API setup (Axios)
│       └── utils          Validation helpers
├── server                 Express API
│   ├── config             Database connection
│   ├── controllers        Request handling and business rules
│   ├── middleware         Login check
│   ├── models             Mongoose schemas
│   ├── routes             URL to controller mapping
│   └── utils              Validation rules
└── docs/screenshots       Images used in this README
```

---

## 🔒 Security

- Passwords are hashed with **bcrypt**; recovery codes are stored only as **hashes**.
- Login uses **JWT** tokens that expire after 7 days.
- Every database query is filtered by the logged-in user, so **one user can never read another user's data**.
- The server **validates all input** and accepts only the fields it expects.
- **Helmet** sets safe HTTP headers, **CORS** allows only the configured frontend, and request size is limited.
- **Rate limiting** slows down brute-force attempts on login, sign-up and recovery code reset.
- Secrets live in `.env` files, which are never committed. The server refuses to start with a missing or weak `JWT_SECRET`.

---

## ⚠️ Known limitations

- There is no email, so password reset uses the recovery code. If someone loses both their password and their recovery code, the account cannot be recovered.
- The login token is kept in the browser's local storage.
- Rate limit counters are kept in server memory and reset when the server restarts.

---

## 🧭 Roadmap

- [ ] Email and push notifications for reminders
- [ ] Application timeline (history of every status change)
- [ ] Export applications to CSV
- [ ] Resume and job description matching
- [ ] Automated tests

---

## 📚 What I learned

- Building a REST API with Express and designing MongoDB schemas
- Authentication with JWT and password hashing
- Keeping each user's data private on the server
- Validating input on the client and the server
- State management with React Context and protected routes
- Git workflow, environment variables and keeping secrets out of GitHub

---

## 👩‍💻 Author

**Thrisha**, MCA graduate with a PG Diploma in Robotics

[GitHub](https://github.com/thrishajagadhi2003-pixel) · [LinkedIn](https://www.linkedin.com/in/thrisha-p-98a481364/)

If you find this project useful, please give it a ⭐