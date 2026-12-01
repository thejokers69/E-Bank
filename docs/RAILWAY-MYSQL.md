# E-Bank MySQL on Railway (Railway MCP)

Production MySQL for E-Bank lives on **Railway**, not on Render. Render only hosts the Spring Boot API; it connects to Railway over the **public TCP proxy**.

## Live resources (Railway MCP)

| Field | Value |
| ----- | ----- |
| Project | **courteous-rejoicing** (`3f118b78-74b3-454e-a895-89356ab550fa`) |
| Environment | **production** (`20f6ac46-754d-46ef-97c6-cd3f7e8f7c3e`) |
| Service | **MySQL** (`4c0fecdf-60af-4dbf-99f9-d8ae7841b242`) |
| Engine | `mysql:8.4` |
| Public TCP | `sakura.proxy.rlwy.net:17416` → app port `3306` |

Related docs: [RENDER-BACKEND.md](RENDER-BACKEND.md) (API + `SPRING_DATASOURCE_*` on Render).

---

## MCP workflow

Use the **Railway** plugin (`plugin-railway-railway`) or `user-terminal` / Railway CLI when logged in.

```text
list-projects
list-services  projectId=3f118b78-74b3-454e-a895-89356ab550fa
list-tcp-proxies  projectId=…  environmentId=20f6ac46-754d-46ef-97c6-cd3f7e8f7c3e  serviceId=4c0fecdf-60af-4dbf-99f9-d8ae7841b242
list-variables   # names; values via Railway dashboard or `railway variables` CLI
describe-database  # confirms MySQL is running / queries work
```

If the database was sleeping (`sleepApplication: true`), wake it with **`redeploy`** on the MySQL service (do not use `restart-service` unless you explicitly need an in-place restart).

---

## Map Railway → Render (`SPRING_DATASOURCE_*`)

Set these on the Render service `e-bank-backend` (`srv-dc2v98lg1s2s73ba78ng`). **Never commit passwords** to git.

| Render variable | Source (Railway) |
| --------------- | ---------------- |
| `SPRING_DATASOURCE_URL` | JDBC using **TCP proxy** host/port from `list-tcp-proxies`, plus DB name from `MYSQLDATABASE` / `MYSQL_DATABASE` |
| `SPRING_DATASOURCE_USERNAME` | `MYSQLUSER` |
| `SPRING_DATASOURCE_PASSWORD` | `MYSQLPASSWORD` |

Example JDBC **shape** (replace placeholders from Railway Variables):

```text
jdbc:mysql://sakura.proxy.rlwy.net:17416/<DATABASE_NAME>?sslMode=REQUIRED
```

Use the TCP proxy hostname and port from `list-tcp-proxies` if they change. Render must reach the internet-facing proxy, not `RAILWAY_PRIVATE_DOMAIN` alone.

Railway MCP `list-variables` lists names only; copy values from the [Railway dashboard](https://railway.com) or run `railway variables -s MySQL -e production` after `railway login`.

---

## Sleep / cold start

The MySQL service uses **`sleepApplication: true`**. When idle:

- `describe-database` may report the DB as not running.
- The Render API can fail JDBC until MySQL is awake.

**Fix:** `redeploy` the MySQL service, then verify `curl -s https://e-bank-backend-psvn.onrender.com/health` returns `{"status":"UP"}`.

---

## Verify

```bash
curl -s https://e-bank-backend-psvn.onrender.com/health
# {"status":"UP"}
```

If health is `UP` but login fails, check Render logs for JDBC/CORS errors (`list_logs` on Render MCP, service `srv-dc2v98lg1s2s73ba78ng`).
