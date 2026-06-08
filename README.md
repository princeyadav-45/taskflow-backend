# TaskFlow — Backend API

REST API with JWT auth, role-based access (user / admin), and Task CRUD.  
Built with **Node.js · Express · MongoDB (Mongoose)**.

---

## Project Structure

```
taskflow-backend/
├── index.html                  ← Your frontend (already connected)
├── seed.js                     ← Creates demo accounts in MongoDB
├── .env.example                ← Copy → .env and fill in values
├── package.json
└── src/
    ├── index.js                ← Entry point
    ├── config/db.js            ← Mongoose connection
    ├── models/
    │   ├── User.js
    │   └── Task.js
    ├── middleware/auth.js       ← JWT protect + adminOnly guards
    ├── controllers/
    │   ├── authController.js   ← register / login / me
    │   ├── taskController.js   ← CRUD
    │   └── adminController.js  ← list users / set role / delete user
    └── routes/
        ├── authRoutes.js
        ├── taskRoutes.js
        └── adminRoutes.js
```

---

## Quick Start

### 1. Install MongoDB (if not installed)

**macOS**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Ubuntu / WSL**
```bash
sudo apt-get install -y mongodb
sudo systemctl start mongod
```

**Windows** — download the installer from https://www.mongodb.com/try/download/community

### 2. Install dependencies

```bash
cd taskflow-backend
npm install
```

### 3. Create your `.env` file

```bash
cp .env.example .env
```

Open `.env` and set at minimum:
```
MONGO_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=some_very_long_random_string_here
ALLOW_FIRST_ADMIN=true     # lets seed.js create an admin account
```

### 4. Seed the database (demo accounts)

```bash
node seed.js
```

This creates:
| Role  | Email              | Password |
|-------|--------------------|----------|
| Admin | alice@demo.com     | demo123  |
| User  | bob@demo.com       | demo123  |

### 5. Start the server

```bash
# Development (auto-restart on save)
npm run dev

# Production
npm start
```

Server starts at **http://localhost:5000**

---

## Open the Frontend

Just open `index.html` in your browser (double-click or drag into Chrome).  
It connects to `http://localhost:5000/api/v1` automatically.

> **Note:** If your browser blocks `fetch` from a `file://` URL, run a simple local server:
> ```bash
> npx serve .        # from the taskflow-backend folder
> # Then open http://localhost:3000
> ```

---

## API Reference

Swagger UI: **http://localhost:5000/api-docs**

### Auth endpoints

| Method | URL                      | Auth?  | Description          |
|--------|--------------------------|--------|----------------------|
| POST   | /api/v1/auth/register    | No     | Register new user    |
| POST   | /api/v1/auth/login       | No     | Login → JWT          |
| GET    | /api/v1/auth/me          | JWT    | Get own profile      |

### Task endpoints

| Method | URL                      | Auth?  | Description                        |
|--------|--------------------------|--------|------------------------------------|
| GET    | /api/v1/tasks            | JWT    | List own tasks (admin = all)       |
| POST   | /api/v1/tasks            | JWT    | Create task                        |
| GET    | /api/v1/tasks/:id        | JWT    | Get single task                    |
| PUT    | /api/v1/tasks/:id        | JWT    | Update task                        |
| DELETE | /api/v1/tasks/:id        | JWT    | Delete task                        |

### Admin endpoints (role: admin only)

| Method | URL                          | Description           |
|--------|------------------------------|-----------------------|
| GET    | /api/v1/admin/users          | List all users        |
| PATCH  | /api/v1/admin/users/:id/role | Change user role      |
| DELETE | /api/v1/admin/users/:id      | Delete user + tasks   |

---

## Security Practices

- Passwords hashed with **bcryptjs** (12 salt rounds)
- **JWT** tokens expire in 7 days; sent via `Authorization: Bearer <token>`
- Input validated with **express-validator** + sanitized with `.escape()`
- **Rate limiting** — 100 req / 15 min per IP on all `/api/` routes
- CORS restricted to `CLIENT_ORIGIN` env var (set to your frontend URL in production)

---

## Scalability Notes

- **Stateless JWT** — add more API servers behind a load balancer with zero changes
- **MongoDB Atlas** — swap `MONGO_URI` to a cloud URI for managed scaling
- **Redis caching** — add `ioredis` and cache `GET /tasks` per user for high-traffic scenarios
- **Microservices** — auth and tasks are already in separate route/controller modules; split into independent services when needed
- **Docker** — add a `Dockerfile` + `docker-compose.yml` mounting `.env`; the app has no local-file dependencies
