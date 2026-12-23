---
title: Rollbacks that do not need a rebuild
date: 2026-10-27
summary: Every release keeps its image, so going back is a pointer change and takes seconds.
---
A rollback should not depend on your build still working. Acme keeps the image of each release and moves traffic back to it. Nothing is built again.

## Database changes

A rollback moves code, not data. Write migrations that the previous release can still read: add a column first, remove the old one a release later.
