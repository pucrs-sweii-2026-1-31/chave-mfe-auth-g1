# chave-mfe-auth Specification

## Purpose

Create or transform `chave-mfe-auth` into the P1 authentication microfrontend described in `goal.md`.

## Starting Point

In the current local workspace, `chave-mfe-auth` is not a git repository and was created as a new local project during implementation.

If the team has an official professor boilerplate for `chave-mfe-auth`, that boilerplate should be treated as the upstream starting point for repository delivery. The final target remains the same: the repository must become the complete authentication microfrontend described here.

## Target State

The repository must provide a React + TypeScript + MUI authentication microfrontend that can run standalone and be consumed by `chave-shell` through Module Federation.

It must include:

- Vite build setup
- React Router
- MUI theme/components
- auth API client
- auth/session provider
- protected-route support
- auth screens
- tests
- Docker support
- CI workflow
- README and environment documentation

## Required Screens

The MFE must implement:

- Login page at `/login`
- Register page at `/register`
- Forgot password page at `/forgot-password`
- Reset password page at `/reset-password`
- Profile page at `/profile`
- Change password page at `/change-password`

The root route may redirect to `/login`.

Unknown routes should redirect to a safe auth route.

## Required Session Behavior

The frontend must:

- keep the access token in React memory
- rely on backend httpOnly cookie for refresh token
- send API requests with `credentials: "include"`
- call `/auth/refresh` on startup to restore a session
- expose authenticated user state through an auth provider
- redirect anonymous users away from protected routes
- clear local auth state on logout

## API Integration Requirements

The API client must call:

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `POST /auth/change-password`
- `PATCH /users/me`

The backend base URL must be configured through:

- `VITE_AUTH_API_URL`

## Module Federation Requirements

The Vite federation configuration must:

- name the remote `mfe_auth`
- emit `remoteEntry.js`
- expose `./AuthApp`
- optionally expose `./LoginPage`
- share `react`, `react-dom`, and `react-router-dom`

The remote entry must be served at:

```text
http://localhost:4001/assets/remoteEntry.js
```

or the configured Docker/CI equivalent.

## UX Requirements

The UI must be:

- simple
- accessible
- keyboard-friendly
- readable
- clear about loading/error/success states
- consistent with MUI defaults and theme

Forms must provide:

- visible labels
- validation feedback
- disabled/loading states for submit actions
- clear navigation between related auth screens

## Accessibility Requirements

The frontend must support:

- clear labels
- adequate contrast
- large enough controls
- visible focus states
- simple layout
- helpful validation errors
- no reliance on tiny text or visual clutter

## Testing Requirements

Frontend tests must cover:

- validation helpers
- login form rendering
- login flow behavior
- protected route redirection
- profile rendering
- forgot password flow
- reset password flow

Tests must clean up rendered DOM between cases.

## Docker Requirements

The Docker image must:

- build the Vite app
- serve the built `dist` output
- expose port `4001`
- support build-time API URL configuration

## CI Requirements

The GitHub Actions workflow must run:

- `npm ci`
- lint
- typecheck
- tests
- build
- Docker build
- artifact upload
- tag-based release

## Acceptance Criteria

This repository is ready when:

- The MFE runs at `http://localhost:4001`.
- The shell can load its `remoteEntry.js`.
- Auth screens render and call the backend correctly.
- Protected routes redirect anonymous users.
- Login/register establish session state.
- Logout clears session state.
- Tests and build pass.
- CI workflow exists and is realistic.

