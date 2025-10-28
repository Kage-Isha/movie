# Quick Start Guide

## First Time Setup

### 1. Backend Setup (One Time)
```bash
cd c:\Users\Acer\Desktop\dp

# Install Python dependencies
pip install -r requirements.txt

# Apply database migrations
python manage.py migrate

# Create admin user
python manage.py createsuperuser
# Enter username, email, and password when prompted
```

### 2. Frontend Setup (One Time)
```bash
cd c:\Users\Acer\Desktop\dp\frontend

# Install Node dependencies
npm install
```

---

## Daily Usage

### Option 1: Using Batch Files (Easiest)

**Terminal 1 - Backend:**
- Double-click `start_backend.bat` in `c:\Users\Acer\Desktop\dp\`

**Terminal 2 - Frontend:**
- Double-click `start_frontend.bat` in `c:\Users\Acer\Desktop\dp\frontend\`

### Option 2: Manual Commands

**Terminal 1 - Backend:**
```bash
cd c:\Users\Acer\Desktop\dp
python manage.py runserver
```

**Terminal 2 - Frontend:**
```bash
cd c:\Users\Acer\Desktop\dp\frontend
npm run dev
```

---

## Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000/api
- **Admin Panel**: http://localhost:8000/admin

---

## Current Issue Fix

If areas are not being created, run this NOW:

```bash
cd c:\Users\Acer\Desktop\dp
python manage.py migrate
```

This applies the database changes for Kathmandu-only configuration.

---

## Verify Everything Works

1. **Check Backend**:
   - Open: http://localhost:8000/api/areas/
   - Should see: `[]` (empty array) or list of areas

2. **Check Frontend**:
   - Open: http://localhost:3000
   - Should see: Dashboard page

3. **Create Test Area**:
   - Go to Areas page
   - Click "Add Area"
   - Enter name: "Thamel"
   - Click Create
   - Should succeed!

---

## Troubleshooting

### "no such table: cinema_area"
**Fix**: Run `python manage.py migrate`

### "Network Error"
**Fix**: Make sure backend is running on port 8000

### "Module not found"
**Fix Backend**: `pip install -r requirements.txt`
**Fix Frontend**: `npm install`

---

## Stop Servers

Press `Ctrl+C` in each terminal window to stop the servers.
