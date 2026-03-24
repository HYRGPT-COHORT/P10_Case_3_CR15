# Issue Tracking Frontend

React + Vite frontend for the Issue Tracking System.

## Features

- User signup/login with backend integration
- Live inline validation for login/signup forms
- Avatar upload during signup with backend file serving
- Owner flows: create project, create issue, view and edit issues
- Owner flow: delete project from dedicated page with confirmation modal (and backend cascade delete for related issues)
- Owner dashboard with Kanban columns (TO DO, Development, Testing, Completed), regex search, and assignee/priority filters
- Owner sidebar metrics: total projects created and total issues across owned projects
- Assignee dashboard with matching Kanban UI, regex search, and total assigned issue count in sidebar
- Owner and assignee sidebars include direct Home navigation
- Login and signup pages include navbar with Home button
- Inline status update on both dashboards with immediate card movement across columns
- Create Project form (uncontrolled) with inline field validation, owner dropdown from API, and reset/create actions
- Create/Edit Issue forms with inline validation messages, dropdown validation, and reset/create-edit actions
- Issue details show resolved project/assignee names
- Shared dashboard layout and unified styling
- Toast notifications for success actions (login/logout/create/update)

## Backend dependency

This frontend calls backend through the API Gateway at `http://localhost:8080`.

Expected backend route prefixes:

- `/api/users/**`
- `/api/projects/**`
- `/api/issues/**`

## Run locally

1. Start backend services (Eureka, user/project/issue services, API gateway).
2. Install frontend deps:

```bash
npm install
```

3. Run frontend:

```bash
npm run dev
```

The Vite dev server proxies `/api` requests to `http://localhost:8080` (configured in `vite.config.js`).

## Optional environment override

Create `.env` in this folder to override API base URL:

```env
VITE_API_BASE_URL=/api
```

Use `/api` as the base URL so all services resolve correctly (`/users`, `/projects`, `/issues`).
