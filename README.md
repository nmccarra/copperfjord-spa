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

## API types

The API's types in [`src/api/schema.ts`](src/api/schema.ts) are generated from its OpenAPI spec, kept in [`openapi.json`](openapi.json). When the API changes, with it running:

```sh
npm run api:spec    # copy the spec from the API's /v3/api-docs
npm run api:types   # regenerate src/api/schema.ts from it
```

Commit both. A type-check then shows anything in the app that no longer matches the API. Don't edit `schema.ts` by hand.

[`src/api/client.ts`](src/api/client.ts) uses them, through openapi-fetch, to fetch the sensors and, for one metric and range, all four statistics: min, max, average and sum. The API returns one statistic per request, so the client makes four in parallel and merges them per sensor.

## Stack

| Area         | Technology                           |
| ------------ | ------------------------------------ |
| App          | React 19, TypeScript, Vite           |
| Tests        | Vitest, React Testing Library, jsdom |
| Code quality | oxlint, Prettier                     |
| CI           | GitHub Actions, Dependabot           |
