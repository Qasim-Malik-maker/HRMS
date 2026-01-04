# Quick Start - Local Development (FREE)

## Step 1: Install Docker Desktop

1. **Download Docker Desktop for Windows:**
   - Visit: https://www.docker.com/products/docker-desktop
   - Click "Download for Windows"
   - Run the installer (Docker Desktop Installer.exe)

2. **During Installation:**
   - ✅ Check "Use WSL 2 instead of Hyper-V" (recommended)
   - ✅ Check "Add shortcut to desktop"
   - Click "Ok" and wait for installation

3. **After Installation:**
   - Restart your computer if prompted
   - Launch Docker Desktop from Start Menu
   - Wait for Docker to start (whale icon in system tray should be steady)

4. **Verify Installation:**
   Open PowerShell and run:
   ```powershell
   docker --version
   docker-compose --version
   ```
   You should see version numbers.

## Step 2: Start the Application

Once Docker is running, open PowerShell in this directory and run:

```powershell
docker-compose -f docker-compose.local.yml up
```

**First time:** This will download images and build containers (takes 5-10 minutes)

**Subsequent times:** Starts in 1-2 minutes

## Step 3: Access the Application

Once containers are running, open your browser:

- **Web App**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

## Step 4: Setup Database

Open a **new PowerShell window** and run:

```powershell
# Enter backend container
docker exec -it hrms-backend-local sh

# Inside container, run:
cd apps/backend
pnpm prisma migrate dev
pnpm prisma generate
```

## Step 5: Stop When Done

Press `Ctrl+C` in the terminal, or run:

```powershell
docker-compose -f docker-compose.local.yml down
```

## Troubleshooting

### Docker Desktop Not Starting
- Make sure WSL 2 is installed
- Restart your computer
- Check Windows updates

### Port Already in Use
- Close other applications using ports 3000, 5173, 5432, 6379
- Or change ports in `docker-compose.local.yml`

### Need Help?
Check `LOCAL_SETUP.md` for detailed instructions.

## That's It! 🎉

You're now running the HRMS system locally - **completely FREE!**

