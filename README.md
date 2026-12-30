# Myntra-inspired MERN Store

A full-stack fashion storefront built with React, Vite, Express, MongoDB and JWT-based authentication. This is an independent learning project and is not affiliated with Myntra.

## Features
- Responsive storefront, search and category filters
- Product details, cart and wishlist
- Registration, login, profile and logout
- Server-side password hashing with bcrypt
- Short-lived access JWT held in frontend memory
- Rotating refresh JWT in an HttpOnly, SameSite cookie
- Protected API routes and ownership checks
- Product seed script and health endpoint

## Requirements
Node.js 20+, npm, and MongoDB (local or hosted).

## Setup
1. Copy `server/.env.example` to `server/.env` and set a long random JWT secret, MongoDB URI and client origin.
2. Install dependencies from the repository root: `npm install`.
3. Seed sample products: `npm run seed --workspace server`.
4. Start both apps: `npm run dev`.
5. Open http://localhost:5173.

The API runs at http://localhost:5000. For production, serve the client and API over HTTPS, set `COOKIE_SECURE=true`, use a strict CORS allowlist, and store secrets only in the server environment.

## Authentication flow
1. Register/login sends credentials over HTTPS to `/api/auth/register` or `/api/auth/login`.
2. The server validates input, hashes new passwords with bcrypt, or compares the submitted password to the stored hash.
3. On success the server returns a short-lived access token in the response body and sets a random refresh JWT in an HttpOnly, SameSite cookie. The refresh token's SHA-256 hash and expiry are stored in MongoDB.
4. The client keeps the access token in memory (not localStorage) and sends it as a Bearer token for protected requests.
5. When the access token expires, the client calls `/api/auth/refresh`. The server validates the cookie, checks its stored hash, revokes the old token and rotates to a new refresh token.
6. Logout revokes the current refresh token and clears the cookie.

### Credential and token handling
- Passwords are never stored or logged in plaintext.
- Access tokens are short-lived (15 minutes by default).
- Refresh tokens are HttpOnly cookies and cannot be read by browser JavaScript.
- Refresh tokens are rotated and their hashes, not raw values, are stored in MongoDB.
- JWT signing secret exists only on the server.
- Cookies use HttpOnly, SameSite=Lax and Secure in production.
- CORS is restricted to the configured client origin and credentials are enabled.
- Do not deploy cross-site cookie configurations without CSRF protection. Keep client and API same-site where possible.
- Never commit `.env` or production credentials.

## API
| Method | Endpoint | Access |
|---|---|---|
| GET | /api/health | Public |
| GET | /api/products | Public |
| GET | /api/products/:id | Public |
| POST | /api/auth/register | Public |
| POST | /api/auth/login | Public |
| POST | /api/auth/refresh | Refresh cookie |
| POST | /api/auth/logout | Refresh cookie |
| GET | /api/auth/me | Access token |
| PATCH | /api/users/me | Access token |
| GET | /api/users/me/cart | Access token |
| PUT | /api/users/me/cart | Access token |
| GET | /api/users/me/wishlist | Access token |
| PUT | /api/users/me/wishlist | Access token |

## Project structure
```
client/   React UI and in-memory auth state
server/   Express API, Mongo models, auth middleware and tests
```

## Tests
Run `npm test`. Tests cover token hashing and expiry helpers. Full integration tests require a running MongoDB instance and are not claimed by the unit suite.
