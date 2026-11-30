# AGENTS.md

Notes app: Spring Boot 3.3.3 + PostgreSQL backend at the repo root, Vue 3 (Vue CLI 5) frontend in `my-app/`. There are no tests in the repo.

## Layout
- Backend (Maven, Java 17): `src/main/java/`. Main class `infrastructure/Core.java`; it scans only the `domain` and `infrastructure` packages. REST controller: `infrastructure/Controller.java`, mounted at `/notes`, which also serves user register/login. Persistence uses Spring Data JDBC entities in `domain/` (`@Table("notes")`, `@Table("users")`).
- `src/main/java/telegrambot/` is dead code. The Telegram dependencies in `pom.xml` and all Telegram imports and annotations are commented out. Don't assume the bot works or try to re-enable it without adding the dependencies back.
- Frontend: `my-app/src/` (`api.js` holds all backend calls, `router/`, `views/`, `components/`). The root `package.json` only holds `sortablejs`; run npm commands inside `my-app/`.
- `target/` and `my-app/dist/` are build output. Don't edit them.

## Commands
- Backend build: `mvn package` (there is no `mvnw`; use a system Maven). Produces `target/youtest2-1.0-SNAPSHOT.jar`.
- Backend run: `mvn spring-boot:run` or run `infrastructure.Core` from the IDE. It listens on 8080.
- Frontend (from `my-app/`): `npm install`, `npm run serve`, `npm run build`, `npm run lint`.
- `npm run lint` auto-fixes files (`vue-cli-service lint` runs with fix). Review the diff afterwards.
- No test suite, no backend lint, no typecheck. Verification is `mvn package` plus `npm run build` and running the app.

## Config and environment
- The active Spring profile is set in `src/main/resources/application.properties` (`spring.profiles.active=dev`).
- `application-dev.properties` (local Postgres at `localhost:5432/youtest2`, CORS origin `http://localhost:8081`) and `application-prod.properties` (Amvera-hosted Postgres) are gitignored or contain credentials. Don't print, copy, or commit their values. `application.yml` has a commented-out Telegram token. Treat it as sensitive too.
- Run the frontend on port 8081 (`npm run serve -- --port 8081`). Vue CLI defaults to 8080, which the backend uses, and the dev CORS origin only allows `localhost:8081`.
- Frontend API base is `VUE_APP_API_URL`, read by `my-app/src/api.js`. `.env.local` points to `http://localhost:8080`; `.env.production` points to the Amvera backend. Vue CLI only loads variables prefixed `VUE_APP_`. `VITE_APP_NAME` is ignored.
- Local dev needs a running PostgreSQL with database `youtest2`. The `users` and `notes` tables are not created by the app (no schema or migration files, and no `spring.sql.init`). The tables must already exist.
- The `spring-boot-starter-data-jdbc` version is pinned to 3.0.4 in `pom.xml`, overriding the Spring Boot 3.3.3 parent. Check with the user before changing it.

## Deployment
- Backend: Amvera, configured by `amvera.yml` (JVM, Maven toolchain 17, artifact `target/*.jar`, jar `youtest2-1.0-SNAPSHOT.jar`, port 8080, persistent mount `/data`). Keep the jar name in sync with the pom version.
- Backend CORS is driven by `cors.allowed.origins`, which must be set per profile. Prod allows `https://youtest2.vercel.app` only.
- Frontend: Vercel. Its SPA rewrite config is `my-app/versel.json`, misspelled. Vercel reads `vercel.json`, so the rewrites probably aren't applied. Check before relying on client-side routes.
- `src/main/resources/tasktraker2` is a personal notes file, not configuration. Don't treat it as a spec.
