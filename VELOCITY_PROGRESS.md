# VELOCITY CHAMPIONSHIP — Progress
**Overall: ~70%** (honest estimate)
| Area | Status |
|---|---|
| Java race engine + BigDecimal prize calculator | DONE, 9/9 tests pass (run via JDK21 javac module) |
| Spring Boot: REST, WebSocket (result + 10 Hz clock), JPA tournament history, Spring Security (ROLE_ADMIN via Basic auth), MySQL schema | WRITTEN, **never compiled or run** (no Maven access in the build environment) |
| Backend tests (DataJpaTest, WebMvcTest) | WRITTEN, **never run** |
| Frontend: all screens, WebSocket client (REST + offline-demo fallback), crouch start, podium, LED boards, animated water, admin login | `npm run build` passes; **not browser-tested** |
| Characters | Rigged animated sourced models — TEMPORARY. Size normalisation verified in Node (found+fixed a skinned-bounds bug) |
| Arenas | Procedural, improved — not Blender-grade photoreal |
| Blender pipeline | script written, untested |
## First things to do on your machine
1. `cd backend && mvn test` then `mvn spring-boot:run` (set ADMIN_PASSWORD, MySQL creds). 2. `cd frontend && npm i && npm run dev`, play a full race, report visual bugs.
## Remaining
Browser QA; Blender-made athletes/stadiums; real start-block crouch & victory animations; JUnit port of CoreTests.
