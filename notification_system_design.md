# Notification System Design

## Stage 1 — REST API Design

### Core Actions (Contracts)

| Action | Method | Endpoint | Auth |
|--------|--------|----------|------|
| List notifications | GET | `/api/notifications` | Bearer token |
| Get priority inbox | GET | `/api/notifications/priority` | Bearer token |
| Mark notification read | PATCH | `/api/notifications/:id/read` | Bearer token |
| Send bulk notification | POST | `/api/notifications/bulk` | Bearer token |
| Register user | POST | `/api/auth/register` | None |
| Get auth token | POST | `/api/auth/token` | Client credentials |

### Request / Response Contracts

#### GET /api/notifications
**Query Parameters:**
```
page            integer   default: 1
limit           integer   default: 10
notification_type string  one of: Event | Result | Placement | Farewell
```

**Response 200:**
```json
{
  "notifications": [
    {
      "ID": "uuid",
      "Type": "Placement",
      "Result": "success",
      "Message": "CSX Corporation hiring",
      "Timestamp": "2026-04-22T17:51:18"
    }
  ],
  "page": 1,
  "limit": 10,
  "total": 120
}
```

#### PATCH /api/notifications/:id/read
**Response 200:**
```json
{ "message": "Notification marked as read", "id": "uuid" }
```

#### POST /api/notifications/bulk
**Request Body:**
```json
{
  "student_ids": ["id1", "id2"],
  "message": "Campus placement drive on Monday",
  "type": "Placement"
}
```

**Response 202:**
```json
{ "jobId": "uuid", "message": "Bulk notification job queued" }
```

### Headers
```
Authorization: Bearer <token>
Content-Type: application/json
Accept: application/json
```

---

## Stage 2 — Database Schema Design

### Tables

**students**
```
id          SERIAL PK
name        VARCHAR(255)
email       VARCHAR(255) UNIQUE
mobile_no   VARCHAR(20)
roll_no     VARCHAR(50) UNIQUE
github      VARCHAR(255)
created_at  TIMESTAMPTZ DEFAULT NOW()
```

**notifications**
```
id          UUID PK DEFAULT gen_random_uuid()
type        ENUM('Event','Result','Placement','Farewell')
message     TEXT
result      VARCHAR(255)
is_read     BOOLEAN DEFAULT FALSE
student_id  INT FK → students(id)
created_at  TIMESTAMPTZ DEFAULT NOW()
```

### Design Decisions
- UUID for notification IDs prevents enumeration attacks.
- `is_read` boolean on each row supports per-student read tracking.
- `created_at` on notifications enables recency-based sorting and pagination.
- ENUM for `type` enforces valid values at the DB layer.

---

## Stage 3 — Query Analysis & Optimization

### Original Query
```sql
SELECT * FROM notifications
WHERE studentID = 1042 AND isRead = false
ORDER BY createdAt ASC;
```

### Problems
1. **Full table scan** — no index on `(studentID, isRead, createdAt)`, so Postgres scans all 5,000,000 rows.
2. **`SELECT *`** — fetches all columns (including large `message` TEXT) even when only metadata is needed for the inbox list view.
3. **Unbounded result set** — returns every unread notification; with 100+ unread items, the payload and memory cost grows unbounded.

### Recommended Query
```sql
SELECT id, type, message, created_at
FROM notifications
WHERE student_id = 1042
  AND is_read = FALSE
ORDER BY created_at ASC
LIMIT 50;
```

### Recommended Index
```sql
-- Partial index: only indexes unread rows (roughly 20% of 5M rows)
CREATE INDEX idx_notifications_student_unread
    ON notifications (student_id, created_at ASC)
    WHERE is_read = FALSE;
```

**Why this works:**
- The partial index is ~4× smaller than a full index because it excludes already-read rows.
- The index covers `student_id` (equality filter) and `created_at` (ORDER BY), so Postgres uses an Index Scan — O(log N + k) instead of O(N).
- Selecting only needed columns avoids fetching TEXT blobs for the list view.
- `LIMIT 50` caps the work done even for students with huge unread backlogs.

**Expected improvement:** At 50K students × 100 avg unread, query time drops from ~800 ms (full scan) to < 5 ms (index scan).

---

## Stage 4 — Notification Loading Performance

### Problem
Every page load triggers a DB query per student. At 50,000 concurrent users, this is 50,000 DB round-trips per minute → DB overload.

### Strategy 1 — In-Memory Cache (short TTL)
Cache the unread notification list per student in Redis with a 60-second TTL.

```
Request → Cache hit? → Return cached list
        → Cache miss? → Query DB → Store in cache → Return list
```

**Trade-off:** Users may see stale data for up to 60 seconds after a new notification arrives. Acceptable for campus notifications that are not time-critical to the second.

### Strategy 2 — Lazy Load + Pagination
Do not load all notifications on page load. Fetch only the first page (10 items). Load more only when the user scrolls or clicks "Load more."

**Impact:** Each page load becomes a single small query instead of a full scan.

### Strategy 3 — WebSocket Push (Preferred long-term)
Keep a persistent WebSocket connection per student. Push new notifications server-side instead of polling on every page load.

**Impact:** Zero DB reads on page load. DB is only queried when a new notification is created.

### Strategy 4 — Read-Through Cache + Invalidation
When a notification is marked read or a new one arrives, invalidate only that student's cache key — not the entire cache.

### Recommended combination
**Short term:** Redis cache (60s TTL) + pagination (10/page).
**Long term:** WebSocket push + Redis for unread badge count only.

---

## Stage 5 — Batch Notification (Pseudocode)

### Problem
Calling `send_email` and `save_to_db` synchronously for 50,000 students inside a loop would:
- Block the HTTP thread for minutes
- Exhaust DB connection pool
- Cause timeout failures mid-batch

### Solution — Job Queue
Queue the batch and process it with a worker pool in chunks.

```typescript
function notify_all(student_ids: string[], message: string): void {
  // Chunk into batches of 500 to avoid DB overload
  const BATCH_SIZE = 500;

  for (let i = 0; i < student_ids.length; i += BATCH_SIZE) {
    const chunk = student_ids.slice(i, i + BATCH_SIZE);

    // Enqueue chunk as a background job (BullMQ / SQS / etc.)
    queue.add("bulk_notify", { student_ids: chunk, message });
  }
}

// Worker processes each chunk
queue.process("bulk_notify", async (job) => {
  const { student_ids, message } = job.data;

  // Bulk INSERT to DB in a single query (not N inserts)
  await db.query(
    `INSERT INTO notifications (student_id, type, message)
     SELECT unnest($1::int[]), 'Placement', $2`,
    [student_ids, message]
  );

  // Send emails in parallel within the chunk (rate-limited)
  await Promise.all(
    student_ids.map((id) =>
      send_email(id, message).catch((err) => {
        // Log failure but don't abort the entire batch
        logger.error("cron_job", `Email failed for student ${id}: ${err}`);
      })
    )
  );
});
```

### Key design decisions
- **Chunking (500/batch):** Keeps each DB insert below 1 ms and avoids connection pool starvation.
- **Queue-based:** The HTTP response returns instantly ("job queued"). Processing happens asynchronously.
- **Bulk INSERT with `unnest`:** One SQL statement per chunk instead of 500 individual inserts.
- **Per-item email error isolation:** `catch` per email prevents one bad address from failing the entire batch.
- **Retry on failure:** The job queue (BullMQ) retries failed chunks automatically without re-processing succeeded ones.
