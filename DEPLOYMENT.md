# Production Deployment Guide

## Architecture

```
                    ┌─────────────┐
                    │   Nginx     │
                    │  (SSL/TLS)  │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
        ┌─────▼─────┐ ┌───▼───┐ ┌─────▼─────┐
        │ Frontend  │ │  API  │ │   MSSQL   │
        │  (React)  │ │(Node) │ │  Server   │
        └───────────┘ └───┬───┘ └───────────┘
                            │
                      ┌─────▼─────┐
                      │  Uploads  │
                      │  Volume   │
                      └───────────┘
```

## Step 1: Server Requirements

- **OS:** Ubuntu 22.04 LTS or Windows Server 2019+
- **RAM:** Minimum 8 GB (16 GB recommended)
- **CPU:** 4 cores minimum
- **Storage:** 100 GB SSD
- **Software:** Docker 24+, Docker Compose 2+

## Step 2: Clone and Configure

```bash
git clone <repository-url> /opt/dgp
cd /opt/dgp
cp backend/.env.example backend/.env
```

Edit `backend/.env` and `docker-compose.yml` with production values.

## Step 3: Initialize Database

```bash
# Start MSSQL only first
docker-compose up -d mssql

# Wait for health check, then run scripts
docker exec -it dgp-mssql /opt/mssql-tools18/bin/sqlcmd \
  -S localhost -U sa -P "YourPassword" -C \
  -i /docker-entrypoint-initdb.d/01_schema.sql

# Repeat for 02, 03, 04 scripts
```

## Step 4: Deploy All Services

```bash
docker-compose up -d --build
docker-compose ps
docker-compose logs -f backend
```

## Step 5: SSL with Nginx Reverse Proxy

```nginx
server {
    listen 443 ssl http2;
    server_name grievance.district.gov.in;

    ssl_certificate /etc/letsencrypt/live/grievance.district.gov.in/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/grievance.district.gov.in/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
    }

    location /api {
        proxy_pass http://localhost:5000;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

## Step 6: Backup Strategy

### Database Backup (Daily)

```bash
docker exec dgp-mssql /opt/mssql-tools18/bin/sqlcmd \
  -S localhost -U sa -P "Password" -C \
  -Q "BACKUP DATABASE DistrictGrievancePortal TO DISK='/var/opt/mssql/backup/dgp_$(date +%Y%m%d).bak'"
```

### File Uploads Backup

```bash
docker run --rm -v dgp_uploads_data:/data -v /backup:/backup alpine \
  tar czf /backup/uploads_$(date +%Y%m%d).tar.gz /data
```

## Step 7: Health Monitoring

| Check | Endpoint | Expected |
|-------|----------|----------|
| API Health | `GET /health` | 200 OK |
| Frontend | `GET /` | 200 OK |
| Database | Backend logs | "Database connection established" |

## Step 8: Post-Deployment

1. Change all default user passwords
2. Create production admin account
3. Configure SMTP for email notifications
4. Configure SMS gateway API
5. Test grievance submission end-to-end
6. Verify escalation job in backend logs
7. Test PDF/Excel report downloads

## Troubleshooting

| Issue | Solution |
|-------|----------|
| DB connection failed | Check MSSQL health, verify credentials, ensure `trustServerCertificate` |
| CORS errors | Set `CORS_ORIGIN` to exact frontend URL |
| File upload fails | Check `UPLOAD_PATH` volume permissions |
| JWT expired | Frontend auto-refreshes; check refresh token expiry settings |
