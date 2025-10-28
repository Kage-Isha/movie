# Troubleshooting Guide

## Network Error When Creating Areas

### Common Causes and Solutions

#### 1. Backend Server Not Running
**Symptom**: Network error, "No response from server"

**Solution**:
```bash
# Open a terminal and run:
cd c:\Users\Acer\Desktop\dp
python manage.py runserver
```

**Verify**: You should see:
```
Starting development server at http://127.0.0.1:8000/
```

#### 2. Frontend Not Connected to Backend
**Symptom**: Network timeout, CORS errors

**Check**: 
- Backend running on port 8000
- Frontend `.env.local` has correct API URL

**Fix**:
```bash
# In frontend/.env.local
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

#### 3. CORS Issues
**Symptom**: CORS policy error in browser console

**Solution**: Already fixed in `config/settings.py`:
```python
CORS_ALLOW_ALL_ORIGINS = True
CORS_ALLOW_CREDENTIALS = True
```

#### 4. Database Not Migrated
**Symptom**: 500 error, "no such table"

**Solution**:
```bash
cd c:\Users\Acer\Desktop\dp
python manage.py migrate
```

#### 5. Missing Dependencies
**Symptom**: Import errors, module not found

**Solution**:
```bash
pip install Django djangorestframework django-cors-headers django-filter
```

---

## Step-by-Step Startup

### Terminal 1 - Backend
```bash
cd c:\Users\Acer\Desktop\dp

# Install dependencies (first time only)
pip install -r requirements.txt

# Run migrations (first time or after model changes)
python manage.py migrate

# Create superuser (first time only)
python manage.py createsuperuser

# Start server
python manage.py runserver
```

**Expected output**:
```
Django version 4.2.7, using settings 'config.settings'
Starting development server at http://127.0.0.1:8000/
Quit the server with CTRL-BREAK.
```

### Terminal 2 - Frontend
```bash
cd c:\Users\Acer\Desktop\dp\frontend

# Install dependencies (first time only)
npm install

# Start development server
npm run dev
```

**Expected output**:
```
- ready started server on 0.0.0.0:3000, url: http://localhost:3000
```

---

## Testing the Connection

### 1. Test Backend API Directly
Open browser and go to:
```
http://localhost:8000/api/areas/
```

**Expected**: JSON response with areas list (empty array if no areas)

### 2. Test Frontend
Open browser and go to:
```
http://localhost:3000
```

**Expected**: Dashboard page loads

### 3. Check Browser Console
Press F12 in browser, go to Console tab

**Look for**:
- ✅ No red errors
- ❌ CORS errors → Check CORS settings
- ❌ Network errors → Check backend is running
- ❌ 404 errors → Check API URL in .env.local

---

## Common Error Messages

### "Network Error: No response from server"
**Cause**: Backend not running
**Fix**: Start backend with `python manage.py runserver`

### "CORS policy: No 'Access-Control-Allow-Origin' header"
**Cause**: CORS not configured
**Fix**: Already fixed in settings.py, restart backend

### "Failed to fetch areas"
**Cause**: Wrong API URL or backend not running
**Fix**: 
1. Check backend is running on port 8000
2. Verify `.env.local` has `NEXT_PUBLIC_API_URL=http://localhost:8000/api`

### "no such table: cinema_area"
**Cause**: Database not migrated
**Fix**: Run `python manage.py migrate`

### "Connection refused"
**Cause**: Backend not running or wrong port
**Fix**: 
1. Start backend
2. Check it's on port 8000
3. Check firewall isn't blocking

---

## Quick Diagnostic Checklist

- [ ] Backend running? (`python manage.py runserver`)
- [ ] Frontend running? (`npm run dev`)
- [ ] Migrations applied? (`python manage.py migrate`)
- [ ] CORS enabled in settings.py?
- [ ] Correct API URL in `.env.local`?
- [ ] No firewall blocking ports 3000 or 8000?
- [ ] Browser console shows no errors?

---

## Port Issues

### Backend Port 8000 Already in Use
```bash
# Windows - Find and kill process
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Or use different port
python manage.py runserver 8001
# Update .env.local to http://localhost:8001/api
```

### Frontend Port 3000 Already in Use
```bash
# Run on different port
npm run dev -- -p 3001
```

---

## API Endpoints to Test

Test these in browser or Postman:

1. **Areas**: http://localhost:8000/api/areas/
2. **Cinema Halls**: http://localhost:8000/api/cinema-halls/
3. **Screens**: http://localhost:8000/api/screens/
4. **Movies**: http://localhost:8000/api/movies/

**Expected**: JSON response for each

---

## Still Having Issues?

### Check Backend Logs
Look at terminal running `python manage.py runserver`
- Any error messages?
- Request logs showing?

### Check Frontend Logs
Look at terminal running `npm run dev`
- Any compilation errors?
- Module not found errors?

### Check Browser Network Tab
Press F12 → Network tab
- Are requests being made?
- What status codes? (200 = OK, 500 = server error, 404 = not found)
- What's the request URL?

### Restart Everything
```bash
# Stop both servers (Ctrl+C)
# Then restart:

# Terminal 1
cd c:\Users\Acer\Desktop\dp
python manage.py runserver

# Terminal 2
cd c:\Users\Acer\Desktop\dp\frontend
npm run dev
```

---

## Environment Setup Verification

### Backend Requirements
```bash
pip list | findstr Django
# Should show: Django, djangorestframework, django-cors-headers, django-filter
```

### Frontend Dependencies
```bash
npm list --depth=0
# Should show: next, react, axios, etc.
```

---

## Success Indicators

✅ Backend terminal shows:
```
[28/Oct/2025 17:21:00] "GET /api/areas/ HTTP/1.1" 200
```

✅ Frontend loads without errors

✅ Can create areas successfully

✅ Browser console has no red errors

---

## Contact Points

If still stuck:
1. Check backend terminal for error messages
2. Check browser console (F12) for errors
3. Verify both servers are running
4. Check the API URL matches in `.env.local`
