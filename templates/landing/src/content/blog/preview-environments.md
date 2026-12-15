---
title: A preview environment for every pull request
date: 2026-11-18
summary: Reviewers open a running copy of the change instead of reading the diff and guessing.
---
Open a pull request and Acme builds it, starts it with its own database, and posts the address on the request. Push again and the same address serves the new commit. Merge or close, and the environment is deleted.

## What you configure

One file in the repository names your services and how to start them:

```yaml
services:
  web:
    build: npm run build
    start: node dist/server.mjs
    port: 4000
databases:
  main: postgres
```

## What it costs

A preview sleeps after 30 minutes with no requests and wakes on the next one. You pay for the minutes it runs.
