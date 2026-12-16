# NoQs API: Performance Report

Endpoint: GET /api/menu, 2000 requests per run.

| Metric | Direct database | Cached | Change |
|---|---|---|---|
| Average latency (ms) | 1.119 | 0.683 | -39.0% |
| p50 (ms) | 0.985 | 0.502 | -49.0% |
| p95 (ms) | 2.081 | 1.646 | -20.9% |
| p99 (ms) | 2.709 | 2.698 | -0.4% |
| Slowest request (ms) | 8.561 | 8.299 | -3.1% |
| Requests per second | 892 | 1462 | 63.9% |

Cache hits: 2049, misses: 1.

## Notes

- Negative change is better for latency; positive is better for requests per second.
- The database is a local SQLite file, so caching can save very little per request.
- Each column is a single run, so small differences may be noise.
- Entries expire after 60 seconds, and a price update invalidates the cache.
- The cache is in memory, not Redis.
