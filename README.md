# copperfjord-spa

A single-page React and TypeScript app that shows a map of Galway with statistics from the [copperfjord](https://github.com/nmccarra/copperfjord) API's weather sensors, for a chosen date range and metric.

It only reads from the API, so it needs no API key.

## Running locally

You need Node 24 (see `.nvmrc`) and the copperfjord API running on `localhost:8080`. With demo data, from the copperfjord repository:

```sh
./gradlew bootRun --args='--spring.profiles.active=fixtures'
```

Then, here:

```sh
npm install
npm run dev
```

Open the URL Vite prints (usually [localhost:5173](http://localhost:5173)). The dev server forwards `/api` to the API, so the browser sees one origin and the API needs no CORS setup. To use an API elsewhere, set `COPPERFJORD_API_URL`, for example `COPPERFJORD_API_URL=http://localhost:9090 npm run dev`.

## Scripts

| Command             | Does                                                        |
| ------------------- | ----------------------------------------------------------- |
| `npm run dev`       | Starts the dev server with hot reload                       |
| `npm test`          | Runs the tests once (`npm run test:watch` to keep watching) |
| `npm run lint`      | Lints with oxlint, failing on warnings                      |
| `npm run format`    | Formats with Prettier (`format:check` only checks)          |
| `npm run typecheck` | Type-checks without building                                |
| `npm run build`     | Type-checks and builds to `dist/`                           |

CI runs lint, the format check, the type-check, the tests and the build on every pull request.

## Stack

| Area         | Technology                           |
| ------------ | ------------------------------------ |
| App          | React 19, TypeScript, Vite           |
| Tests        | Vitest, React Testing Library, jsdom |
| Code quality | oxlint, Prettier                     |
| CI           | GitHub Actions, Dependabot           |
