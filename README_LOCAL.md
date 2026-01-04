# 🚀 HRMS Local Development - FREE Setup

Run the complete HRMS system on your local machine - **100% FREE, no cloud costs!**

## 📋 Prerequisites

1. **Install Docker Desktop**
   - Download: https://www.docker.com/products/docker-desktop
   - Install and restart your computer
   - Launch Docker Desktop (wait for it to start)

2. **Verify Installation**
   ```powershell
   docker --version
   ```

## 🏃 Quick Start

### Option 1: Use PowerShell Scripts (Easiest)

1. **Start everything:**
   ```powershell
   .\start-local.ps1
   ```

2. **Setup database (in a new terminal):**
   ```powershell
   .\setup-db.ps1
   ```

3. **Stop when done:**
   ```powershell
   .\stop-local.ps1
   ```

### Option 2: Manual Commands

1. **Start services:**
   ```powershell
   docker-compose -f docker-compose.local.yml up
   ```

2. **Setup database (in a new terminal):**
   ```powershell
   docker exec -it hrms-backend-local sh -c "cd apps/backend && pnpm prisma migrate dev"
   docker exec -it hrms-backend-local sh -c "cd apps/backend && pnpm prisma generate"
   ```

3. **Stop services:**
   ```powershell
   docker-compose -f docker-compose.local.yml down
   ```

## 🌐 Access the Application

Once running, open your browser:

- **Web Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **API Health**: http://localhost:3000/health
- **Database Admin** (if needed): http://localhost:8080

## 📁 What's Running

- ✅ **PostgreSQL** - Database (port 5432)
- ✅ **Redis** - Cache (port 6379)
- ✅ **Backend API** - NestJS (port 3000)
- ✅ **Web Frontend** - React (port 5173)

## 🔧 Development Tips

### View Logs
```powershell
# All services
docker-compose -f docker-compose.local.yml logs -f

# Specific service
docker-compose -f docker-compose.local.yml logs -f backend
```

### Restart a Service
```powershell
docker-compose -f docker-compose.local.yml restart backend
```

### Rebuild After Changes
```powershell
docker-compose -f docker-compose.local.yml up -d --build backend
```

### Access Database
```powershell
docker exec -it hrms-postgres-local psql -U postgres -d hrms
```

## 🐛 Troubleshooting

### Docker Not Starting
- Make sure Docker Desktop is running
- Check Windows WSL 2 is installed
- Restart your computer

### Port Already in Use
- Close applications using ports 3000, 5173, 5432, 6379
- Or change ports in `docker-compose.local.yml`

### Database Connection Error
- Wait for postgres to be healthy (check logs)
- Make sure migrations ran: `.\setup-db.ps1`

### Clean Start
```powershell
docker-compose -f docker-compose.local.yml down -v
docker-compose -f docker-compose.local.yml up --build
```

## 📚 More Help

- **Detailed Guide**: See `LOCAL_SETUP.md`
- **Quick Start**: See `QUICK_START.md`
- **Cost Analysis**: See `COST_ANALYSIS.md`

## 💰 Cost: $0.00

Everything runs locally - no cloud, no subscriptions, completely FREE! 🎉

---

**Ready to start?** Run `.\start-local.ps1` and you're good to go!

