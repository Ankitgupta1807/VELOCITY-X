#!/usr/bin/env bash
# One-command local run. Needs: Docker, JDK 17+, Maven, Node 18+.
set -e
docker compose up -d mysql
(cd backend && DB_USER=root DB_PASS=velocity ADMIN_PASSWORD=${ADMIN_PASSWORD:-change-me} mvn -q test && DB_USER=root DB_PASS=velocity ADMIN_PASSWORD=${ADMIN_PASSWORD:-change-me} mvn spring-boot:run) &
(cd frontend && npm install && npm run dev)
