# chave-mfe-auth

Authentication microfrontend for the Chave P1 authentication and authorization foundation.

This app is a React + TypeScript + MUI Vite application that runs standalone at `http://localhost:4001` and exposes a Module Federation remote for `chave-shell`.

## Features

- Login, registration, forgot password, reset password, profile, change password, and logout.
- Session-aware routing with protected `/profile` and `/change-password` routes.
- Access token kept only in React memory.
- Refresh token handled by the backend through an httpOnly cookie.
- API client sends `credentials: "include"` on every request.
- Startup session restore through `POST /auth/refresh`.
- Module Federation remote named `mfe_auth`.
- Tests for validation, login, protected routing, profile, forgot password, and reset password flows.

## Environment

Copy the example file and adjust the API URL when needed:

```bash
cp .env.example .env
```

| Variable | Default | Description |
|---|---|---|
| `VITE_AUTH_API_URL` | `http://localhost:3001` | Auth backend base URL |

## Local Development

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:4001
```

## Routes

| Route | Access | Description |
|---|---|---|
| `/login` | Public | User login |
| `/register` | Public | Account registration |
| `/forgot-password` | Public | Password reset request |
| `/reset-password` | Public | Password reset with token |
| `/profile` | Protected | Current user profile |
| `/change-password` | Protected | Authenticated password change |

The root route and unknown routes redirect to `/login`.

## API Contract

The client calls these backend endpoints:

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `POST /auth/change-password`
- `PATCH /users/me`

## Module Federation

The remote is configured as:

| Field | Value |
|---|---|
| Name | `mfe_auth` |
| Remote entry | `remoteEntry.js` |
| Exposes | `./AuthApp`, `./LoginPage` |
| Shared | `react`, `react-dom`, `react-router-dom` |

Default remote entry URL:

```text
http://localhost:4001/assets/remoteEntry.js
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite on port `4001` |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript without emitting files |
| `npm run test` | Run Vitest |
| `npm run build` | Typecheck and build the federated Vite app |
| `npm run preview` | Serve built `dist` on port `4001` |

## Docker

Build with the API URL baked into the Vite build:

```bash
docker build --build-arg VITE_AUTH_API_URL=http://localhost:3001 -t chave-mfe-auth .
docker run --rm -p 4001:4001 chave-mfe-auth
```

The container serves the built `dist` output on port `4001`.
