# 3W Mini Social Post Application

A clean, responsive full-stack social feed application inspired by the **TaskPlanet Social Page** — built with **React.js (Vite)**, **Material UI (MUI)**, **Basic CSS** *(no TailwindCSS)*, **Node.js + Express**, and **MongoDB Atlas** using **strictly two collections** (`users` and `posts`).

## Live Deployment

- **Frontend (Vercel):** https://3w-frontend-two.vercel.app
- **Backend API (Render):** https://threew-backend-seuz.onrender.com
- **API Health Check:** https://threew-backend-seuz.onrender.com/api/health
- **Database:** MongoDB Atlas (`3w_social` — strictly `users` & `posts` collections)

---

## Features

- **Account Creation & Auth:** Signup and login with email, username, and password (`bcryptjs` hashing + stateless JWT Bearer auth).
- **Flexible Post Creation:** Publish **text**, **image** (file upload or pasted URL), or **both** — neither field is mandatory individually.
- **Public Social Feed:** All users' posts visible in a clean public feed displaying avatar, display name, `@username`, TaskPlanet-style formatted timestamp, text/image content, likes count, and comments count.
- **Instant Likes & Comments (Optimistic UI):** Toggle likes and post comments with immediate UI updates and automatic rollback on failure. Saves the **`username`** of every user who liked or commented directly inside the post document.
- **Likes List & Comment Management:** View who liked a post in a dedicated modal; expand inline comments and delete your own comments or posts.
- **Filter Tabs & Live Search:** Switch between `All Posts`, `My Posts`, `Most Liked`, and `Most Commented`, plus debounced keyword/username search.
- **Efficient Pagination:** Server-side paginated feed API (`page`, `limit`, `sort`, `author`, `search`) paired with automatic `IntersectionObserver` infinite scroll and a manual **Load More** fallback.
- **Light / Dark Mode & Responsive UI:** Theme toggle in the top bar, 3-column desktop layout with live Community Pulse stats & Top Contributors, and a fixed TaskPlanet-style blue bottom navigation bar on mobile viewports.
- **Render-Safe Image Handling:** Supports **Cloudinary** CDN uploads when configured, with automatic fallback to client-side compressed base64 data URIs or validated external `http(s)` URLs.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React 18, Vite, React Router v6, Axios |
| UI & Styling | **Material UI (MUI v6)** + **Basic CSS** *(strictly NO TailwindCSS)* |
| Backend | Node.js (ESM), Express 4, Helmet, CORS, Express Rate Limit, Morgan, Multer |
| Database | MongoDB Atlas (Mongoose 8) — **strictly 2 collections: `users` and `posts`** |
| Auth | `bcryptjs` + stateless JWT (`Authorization: Bearer <token>`) |
| Media | Cloudinary (optional) with compressed inline/URL fallback |

---

## Strict 2-Collection MongoDB Schema

No extra `likes`, `comments`, or `sessions` collections are created. Both `likes` and `comments` (including saved `username` values) are embedded directly in `posts`.

```text
users (collection)
├── _id: ObjectId
├── name: String
├── username: String (unique, lowercase, 3–24 chars)
├── email: String (unique, lowercase)
├── password: String (bcrypt hash, select: false)
├── avatarColor: String
└── createdAt / updatedAt: Date

posts (collection)
├── _id: ObjectId
├── author: ObjectId (ref users, indexed)
├── authorName, authorUsername, authorAvatarColor: String
├── text: String (optional if imageUrl present, max 1000 chars)
├── imageUrl: String (optional if text present)
├── imagePublicId: String (Cloudinary cleanup ID, nullable)
├── likes: [{ user: ObjectId, username: String, likedAt: Date }]
├── likesCount: Number (indexed for Most Liked sort)
├── comments: [{ _id, user: ObjectId, username: String, name, avatarColor, text, createdAt }]
├── commentsCount: Number (indexed for Most Commented sort)
└── createdAt / updatedAt: Date
```

---

## Folder Structure

```text
3W-Full-Stack-Internship-Assignment/
├── backend/
│   ├── src/
│   │   ├── config/         # MongoDB & Cloudinary configuration
│   │   ├── controllers/    # authController, postController
│   │   ├── middleware/     # authMiddleware, uploadMiddleware, errorMiddleware
│   │   ├── models/         # User.js ('users'), Post.js ('posts')
│   │   ├── routes/         # authRoutes, postRoutes
│   │   ├── services/       # imageService (Cloudinary + fallback)
│   │   ├── utils/          # generateToken, validators
│   │   ├── app.js          # Express middleware & routes
│   │   └── server.js       # Entry point & graceful shutdown
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── api/            # Axios client, authApi, postApi
│   │   ├── components/     # common/, layout/, posts/
│   │   ├── context/        # AuthContext, ThemeContext, ToastContext
│   │   ├── hooks/          # usePosts (optimistic UI + pagination), useDebounce
│   │   ├── pages/          # FeedPage, AuthPage, ProfilePage
│   │   ├── styles/         # global.css (CSS variables, zero Tailwind)
│   │   ├── theme/          # MUI Light/Dark theme factory
│   │   ├── utils/          # formatDate, avatarUtils, imageUtils
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── vercel.json
│   └── package.json
├── render.yaml
└── README.md
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & MongoDB connection health check |
| `POST` | `/api/auth/signup` | Public | Create user account & return JWT |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Required | Fetch current user profile |
| `GET` | `/api/posts` | Optional | Paginated feed (`page`, `limit`, `sort`, `author`, `search`) |
| `GET` | `/api/posts/stats` | Public | Live aggregate counts & top contributors |
| `GET` | `/api/posts/:id` | Optional | Fetch single post |
| `POST` | `/api/posts` | Required | Create post (text, image file/URL, or both) |
| `PATCH` | `/api/posts/:id` | Owner | Edit post text |
| `DELETE` | `/api/posts/:id` | Owner | Delete post (and Cloudinary image if present) |
| `POST` | `/api/posts/:id/like` | Required | Atomic toggle like (saves `username`) |
| `POST` | `/api/posts/:id/comments` | Required | Add comment (saves `username`) |
| `DELETE` | `/api/posts/:id/comments/:commentId` | Owner | Delete own comment (or post owner) |

---

## Local Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Fill in MONGODB_URI and JWT_SECRET (Cloudinary keys are optional)
npm run dev
```
Runs at `http://localhost:5000` (health check: `http://localhost:5000/api/health`).

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
# Default VITE_API_URL=http://localhost:5000/api
npm run dev
```
Runs at `http://localhost:5173`.

---

## Deployment Guide

### 1. Database — MongoDB Atlas
1. Create a free **M0 cluster** in [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Add a database user and allow network access (`0.0.0.0/0` for Render).
3. Copy your connection string (replace `<username>`, `<password>`, and append database name `/3w_social`).

### 2. Backend — Render
1. Push this repo to GitHub and create a new **Web Service** on [Render](https://render.com) (or import using `render.yaml`).
2. Set **Root Directory:** `backend`, **Build Command:** `npm install`, **Start Command:** `npm start`.
3. Add environment variables:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your-atlas-uri>`
   - `JWT_SECRET=<strong-random-string>`
   - `CLIENT_URL=<your-vercel-url>` (e.g. `https://your-app.vercel.app`)
   - *(Optional)* `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
4. Verify `https://<your-render-service>.onrender.com/api/health` returns `"status": "ok"` and `"db": "connected"`.

### 3. Frontend — Vercel
1. Import the same GitHub repository in [Vercel](https://vercel.com).
2. Set **Root Directory:** `frontend` (Vite preset auto-detected; `vercel.json` handles SPA rewrites).
3. Add environment variable:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
4. Deploy, then update Render's `CLIENT_URL` to match the live Vercel domain.
