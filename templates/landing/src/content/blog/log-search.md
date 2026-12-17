---
title: Search logs by request, not by server
date: 2026-09-30
summary: One request id ties together the lines from every service it passed through.
---
Acme gives each request an id and adds it to the lines your services print while they handle it. Search for the id and read the whole path in order, with the time each step took.

Send the `x-request-id` header on calls between your services, and the id follows the request.
