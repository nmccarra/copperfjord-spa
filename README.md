# copperfjord-spa

A single-page React and TypeScript app that shows a map of Galway with statistics from the [copperfjord](https://github.com/nmccarra/copperfjord) API's weather sensors, for a chosen date range and metric.

It only reads from the API, so it needs no API key.

![The map of Galway with each sensor's average temperature for the last 7 days, and a table of every statistic below it](docs/screenshot.png)

## Using it

- **From** and **To** pick whole days, in Irish time, up to 31 days. It opens on the last 7 days.
- **Metric** picks temperature, humidity or wind speed.
- Each marker is labelled with the sensor's average. Click it for the min, max, average and number of readings. The table below the map lists the same for every sensor.
- Changing the days or the metric updates both. A grey marker means the sensor has no readings in the range.

The API measures ranges in hours, so a range is rejected if a clock change makes it shorter than a day or longer than 31 days: the spring clock-change day on its own (23 hours), or 31 days across the October change. The app explains these instead of sending them.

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

### In Docker

With only Docker installed, the easiest way is from the copperfjord repository, which builds this app from GitHub and runs it beside the API and Postgres:

```sh
SPRING_PROFILES_ACTIVE=fixtures docker compose --profile app up --build
```

The map is then at [localhost:3000](http://localhost:3000). The [`Dockerfile`](Dockerfile) builds the app with Node and serves `dist/` with nginx, which proxies `/api` to `COPPERFJORD_API_URL` (`http://app:8080` by default), as the dev server does.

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

[`src/api/client.ts`](src/api/client.ts) uses them, through openapi-fetch, to fetch the sensors and, for one metric and range, three statistics: min, max and average. The API returns one statistic per request, so the client makes three in parallel and merges them per sensor.

## Stack

| Area         | Technology                           |
| ------------ | ------------------------------------ |
| App          | React 19, TypeScript, Vite           |
| Tests        | Vitest, React Testing Library, jsdom |
| Code quality | oxlint, Prettier                     |
| CI           | GitHub Actions, Dependabot           |
