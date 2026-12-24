# Backend Technical Guide

## Runtime and Dependencies

- Node.js 22 or newer
- pnpm
- Express 5
- Mongoose 9 with MongoDB
- CORS, dotenv, and Morgan

Authentication dependencies will be added with the authentication implementation. The application uses two roles: `user` and `admin`.

## Local Setup

1. From the `server` directory, install dependencies with `pnpm install`.
2. Copy `.env.example` to `.env` and set `MONGODB_URI` to a reachable MongoDB instance, `JWT_SECRET` to a long random secret, and the Cloudinary credentials from your Cloudinary dashboard.
3. Run the development server with `pnpm dev`, or `pnpm start` for a non-watch start.
4. Run tests with `pnpm test`.
5. Check `GET http://localhost:3000/api/health`. It returns HTTP 200 when MongoDB is connected and HTTP 503 otherwise.

## Environment Variables

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `MONGODB_URI` | Yes | — | MongoDB connection string |
| `PORT` | No | `3000` | HTTP port, from 1 through 65535 |
| `CLIENT_ORIGIN` | No | `http://localhost:5173` | Allowed frontend origin for credentialed CORS |
| `JWT_SECRET` | Yes | — | Long random signing secret for HttpOnly JWT cookies |
| `CLOUDINARY_CLOUD_NAME` | Yes | — | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Yes | — | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes | — | Cloudinary API secret; keep it private |
| `NODE_ENV` | No | `development` | Runtime mode; production uses combined request logs and masked server errors |

Keep real credentials in `.env`, which is ignored by Git. Do not commit secrets.

## Server Foundation

- The process validates configuration and connects to MongoDB before opening the HTTP listener.
- `GET /api/health` reports service and database readiness.
- CORS allows the configured frontend origin and credentials for the planned HttpOnly-cookie authentication.
- Morgan logs HTTP requests. JSON request bodies are limited to 1 MB.
- Unknown paths return JSON 404 responses; centralized error handling returns JSON errors and masks internal errors in production.
- SIGINT/SIGTERM close the HTTP server and MongoDB connection gracefully.

## Property Image Uploads

Admins can upload property images with `POST /api/admin/properties/images`, using the authenticated HttpOnly cookie and multipart form data. Add each file under the repeated `images` field. The endpoint accepts JPG/JPEG, PNG, and WebP images, with up to 5 files per request and a 10 MB per-file limit. It returns an `images` array containing Cloudinary `url` and `publicId` values for the existing JSON property create/update endpoints.

When updating a property, omit `images` to keep its current images. If `images` is supplied, send the complete desired image list; omitted prior images are deleted from Cloudinary. Deleting a property also deletes its Cloudinary images.

## Data Model and Planned API

See [DESIGN.MD](./DESIGN.MD) for the MongoDB document model and target API contract. At the foundation stage, only the health endpoint is implemented; authentication, property routes, favorites, and image upload are subsequent implementation phases.
