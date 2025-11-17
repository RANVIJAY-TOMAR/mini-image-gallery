# Mini Image Gallery

Mini Image Gallery is a lightweight full-stack application that lets you upload single JPEG/PNG images (up to 3 MB), preview them instantly in a responsive gallery, and delete them on demand. All images live in backend memory, so nothing touches the filesystem or a database.

## Tech Stack

- **Backend:** Node.js, Express, Multer (memory storage), CORS
- **Frontend:** React (Vite), Axios

---

## Getting Started

### 1. Backend

```bash
cd backend
npm install
npm run dev   # or: npm start
```

- Server runs on `http://localhost:4000`
- Endpoints are CORS-enabled for the frontend

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

- Vite dev server runs on `http://localhost:5173`
- Proxy forwards `/upload` and `/images` requests to `http://localhost:4000`

---

## API Reference

| Method | Endpoint          | Description                           | Notes                            |
|--------|-------------------|---------------------------------------|----------------------------------|
| POST   | `/upload`         | Upload exactly one JPEG/PNG image     | Body: `FormData` field `image`   |
| GET    | `/images`         | List all images in memory             | Returns Base64 payloads          |
| DELETE | `/images/:id`     | Delete image by id                    | 204 on success, 404 if not found |

### Error Responses

- `400`: Missing file, invalid type, or size > 3 MB
- `404`: Image not found (for delete)
- `500`: Unexpected server error

Each error returns `{ "error": "message" }`.

---

## Frontend UX Details

- Single file input + upload button
- Upload progress indicator using Axios `onUploadProgress`
- Responsive CSS grid with lazy-loaded previews (`data:<mime>;base64,...`)
- Delete button on each thumbnail updates UI instantly

---

## Design Decisions

- **In-memory storage:** Meets requirement of avoiding database/filesystem while keeping implementation lightweight. Records store `id`, `filename`, `mimetype`, `Buffer data`, `createdAt`.
- **Validation:** Multer memory storage + manual checks enforce one-file uploads, MIME types, and 3 MB limit before storing.
- **Vite proxy:** Keeps frontend axios calls relative (`/upload`, `/images`) without hardcoding backend URL.
- **Optimistic UI updates:** Delete removes cards immediately; upload refreshes list after success to stay in sync.
- **Modular components:** `ImageCard` dedicated to rendering thumbnails and delete actions, keeping `App.js` manageable.

---

## Limitations & Future Work

- **Volatile storage:** Restarting the server clears all images. For persistence, plug in S3 or a database.
- **Memory footprint:** Large or numerous uploads may exhaust RAM; consider streaming to object storage for production.
- **No tests:** For brevity, backend tests (Jest + Supertest) are omitted but could be added under `backend/tests`.

---

Enjoy the gallery! 🎨

