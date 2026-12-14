# Ministry Service

Express + Mongoose microservice for ministries, backed by MongoDB (use MongoDB Compass to view/import data).

## Quick start

1. Install MongoDB locally and open **MongoDB Compass**, then connect to `mongodb://127.0.0.1:27017`.
2. Install and run:
   ```bash
   npm install
   npm run seed     # loads data/ministries.json into ministry_db.ministries
   npm run dev      # or: npm start
   ```
3. Check: http://localhost:5001/health and http://localhost:5001/api/ministries

## Import the data via Compass instead of `npm run seed`

1. In Compass click **Create Database**: database `ministry_db`, collection `ministries`.
2. Open the collection, **Add Data > Import JSON or CSV file**, choose `data/ministries.json`, type JSON.
3. Make sure `tenantId` stays a **String** (keeps "001"/"002" leading zeros).
4. Then run `npm run dev`. The unique indexes are created automatically on start.

## Docker (optional)

```bash
docker compose up --build
```
Compass can still connect to `mongodb://127.0.0.1:27017`. Seed with `docker compose exec ministry-service node scripts/seed.js`.

## API

| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/ministries` | List. Query: `tenantId`, `status` (0/1), `search`, `page`, `limit` |
| GET | `/api/ministries/:id` | Get one by UUID `id` |
| POST | `/api/ministries` | Body: `ministry_name`, `tenantId`, optional `status`, optional `id` |
| PUT | `/api/ministries/:id` | Update `ministry_name`, `status`, `tenantId` |
| DELETE | `/api/ministries/:id` | Delete |

List response: `{ "ministries": [...], "total": 6, "page": 1, "limit": 50 }`

## Document shape

```json
{ "id": "uuid", "ministry_name": "Ministry of Finance", "status": 0, "tenantId": "nic" }
```
`status`: 0 = active, 1 = inactive. A ministry name must be unique within a tenant.

## React Redux Toolkit example

```js
export const fetchMinistries = createAsyncThunk("ministries/fetch", async (tenantId) => {
  const res = await fetch(`http://localhost:5001/api/ministries?tenantId=${tenantId}`);
  return (await res.json()).ministries;
});
```
