# ML System — Full-Stack Machine Learning Platform

A large, responsive ML operations dashboard for datasets, models, experiments, training jobs, pipelines, predictions, monitoring, feature stores, and team settings.

## Install

```bash
npm install
```

## Build

```bash
npm run build
# or container image:
docker build -t ml-system .
```

## Run

```bash
npm start
# open http://localhost:4173
```

Or open `index.html` with any static file server:

```bash
npx serve -l 4173 .
# or: make start
```

## Test

```bash
npm test
```

## Dependencies

See `package.json` and `package-lock.json`. The UI is static JavaScript; domain logic lives under `src/engines/` and seed data under `src/data/`.

## Main modules

- Overview dashboard, dataset management, model registry
- Experiment tracking, training jobs, ML pipelines
- Batch/real-time predictions, feature store
- Model monitoring, drift and data-quality views
- Alerts, team/RBAC, settings, dark/light theme

## Architecture
See docs/ for detailed module reference.
