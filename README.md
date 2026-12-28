# VELOCITY CHAMPIONSHIP
Simulated 200 m racing tournament (test mode only — no real-money features).
`cd frontend && npm install && npm run dev`
Folders: frontend/ backend/ blender/ database/ docs/ assets/. See VELOCITY_PROGRESS.md.

## Run
Backend (needs JDK17+, Maven, MySQL): `cd backend && mvn spring-boot:run`  (schema in database/schema.sql)
Engine tests without Maven: compile `backend/src` with javac, run `com.velocity.CoreTests`.
Frontend proxies /api to :8080; without the backend the race runs as a labelled offline demo.

## Quick start
`./run-all.sh` (starts MySQL via Docker, runs backend tests + server on :8080, frontend on :5173).
Admin login: user `admin`, password = `ADMIN_PASSWORD` (default `change-me`).
Status of what is verified vs not: see VELOCITY_PROGRESS.md.
