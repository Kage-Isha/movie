# Backend Connection Checklist

## Step 1: Test Backend Directly

Run this command:
```bash
cd c:\Users\Acer\Desktop\dp
python test_connection.py
```

This will check:
- ✓ Database connection
- ✓ Area model working
- ✓ CORS installed
- ✓ REST Framework installed

---

## Step 2: Start Backend Server

```bash
cd c:\Users\Acer\Desktop\dp
python manage.py runserver
```

**Keep this terminal open!**

You should see:
```
Django version 4.2.7, using settings 'config.settings'
Starting development server at http://127.0.0.1:8000/
Quit the server with CTRL-BREAK.
```

---

## Step 3: Test API in Browser

Open your browser and go to:
```
http://localhost:8000/api/areas/
```

**Expected Result**: You should see a JSON response like:
```json
[]
```
or
```json
[
  {
    "id": 1,
    "name": "Thamel",
    "city": "Kathmandu",
    ...
  }
]
```

**If you see this**, backend is working! ✓

**If you get an error**:
- "This site can't be reached" → Backend not running
- "no such table" → Run `python manage.py migrate`

---

## Step 4: Check Frontend Connection

Open browser console (F12) and go to:
```
http://localhost:3000/areas
```

Look in the Network tab:
- Is a request being made to `http://localhost:8000/api/areas/`?
- What's the status code?
  - 200 = Success
  - 0 or Failed = Backend not running
  - 500 = Server error (check backend terminal)

---

## Common Issues

### Issue 1: "Network Error" in Frontend

**Cause**: Backend not running

**Fix**:
```bash
cd c:\Users\Acer\Desktop\dp
python manage.py runserver
```

### Issue 2: "CORS Error"

**Cause**: CORS not properly configured

**Fix**: Already fixed in settings.py. Just restart backend:
```bash
# Press Ctrl+C to stop
python manage.py runserver
```

### Issue 3: "no such table: cinema_area"

**Cause**: Migrations not applied

**Fix**:
```bash
python manage.py migrate
```

### Issue 4: Backend Starts But API Returns Error

**Check**: Backend terminal for error messages

**Common errors**:
- Import errors → Run `pip install -r requirements.txt`
- Database locked → Close any DB browser tools
- Port in use → Kill process or use different port

---

## Verify Both Servers Running

You need TWO terminal windows:

**Terminal 1 - Backend**:
```
Starting development server at http://127.0.0.1:8000/
```

**Terminal 2 - Frontend**:
```
ready - started server on 0.0.0.0:3000
```

Both must be running at the same time!

---

## Quick Test Commands

```bash
# Test if backend port is open
curl http://localhost:8000/api/areas/

# Or in PowerShell
Invoke-WebRequest http://localhost:8000/api/areas/
```

If this works, backend is running correctly.

---

## Still Not Working?

1. **Stop everything** (Ctrl+C in both terminals)

2. **Run migrations**:
```bash
cd c:\Users\Acer\Desktop\dp
python manage.py migrate
```

3. **Test backend**:
```bash
python test_connection.py
```

4. **Start backend**:
```bash
python manage.py runserver
```

5. **Test in browser**: http://localhost:8000/api/areas/

6. **Start frontend** (new terminal):
```bash
cd c:\Users\Acer\Desktop\dp\frontend
npm run dev
```

7. **Try creating area again**
