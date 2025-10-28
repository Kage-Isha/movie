# Quick Setup Guide

## Backend Setup (Django)

1. **Navigate to backend directory**:
```bash
cd c:\Users\Acer\Desktop\dp
```

2. **Install Python dependencies**:
```bash
pip install Django==4.2.7 django-filter==23.5
```

3. **Create migrations**:
```bash
python manage.py makemigrations
python manage.py migrate
```

4. **Create superuser**:
```bash
python manage.py createsuperuser
```

5. **Run Django server**:
```bash
python manage.py runserver
```

Backend will be available at: http://localhost:8000
Admin panel: http://localhost:8000/admin

---

## Frontend Setup (Next.js)

1. **Navigate to frontend directory**:
```bash
cd c:\Users\Acer\Desktop\dp\frontend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Run development server**:
```bash
npm run dev
```

Frontend will be available at: http://localhost:3000

---

## Complete System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Cinema Booking System                    │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  Backend (Django)              Frontend (Next.js)            │
│  Port: 8000                    Port: 3000                    │
│                                                               │
│  ┌──────────────────┐          ┌──────────────────┐         │
│  │  Django REST API │◄─────────┤   Next.js App    │         │
│  │                  │   HTTP    │                  │         │
│  │  - Areas         │          │  - Dashboard      │         │
│  │  - Cinema Halls  │          │  - Areas          │         │
│  │  - Screens       │          │  - Cinema Halls   │         │
│  │  - Movies        │          │  - Screens        │         │
│  │  - Shows         │          │  - Movies         │         │
│  │  - Bookings      │          │  - Shows          │         │
│  │  - Discounts     │          │  - Bookings       │         │
│  │  - Offers        │          │  - Discounts      │         │
│  └──────────────────┘          │  - Offers         │         │
│           │                     └──────────────────┘         │
│           │                                                   │
│  ┌────────▼─────────┐                                        │
│  │   SQLite DB      │                                        │
│  │  (db.sqlite3)    │                                        │
│  └──────────────────┘                                        │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## Features Implemented

### ✅ Backend (Django)
- [x] Area management with CRUD operations
- [x] Cinema hall management with pricing
- [x] Screen/hall configuration with seat layout
- [x] Seat generation with type distribution
- [x] Movie catalog management
- [x] Show scheduling
- [x] Booking system
- [x] Discount management (percentage/fixed)
- [x] Special offers with conditions
- [x] Admin panel for all models
- [x] REST API with filtering and search

### ✅ Frontend (Next.js)
- [x] Dashboard with navigation
- [x] Areas management page
- [x] Cinema halls management with pricing
- [x] Screens management with seat layout config
- [x] Responsive design
- [x] Modal-based forms
- [x] Toast notifications
- [x] TypeScript integration
- [x] API integration layer

### 🚧 To Be Completed
- [ ] Movies management page
- [ ] Shows management page
- [ ] Bookings page with seat selection
- [ ] Discounts management page
- [ ] Special offers management page

---

## Usage Workflow

### 1. Setup Areas
- Go to http://localhost:3000/areas
- Click "Add Area"
- Fill in: Name, City, State, Pincode
- Save

### 2. Create Cinema Hall
- Go to http://localhost:3000/cinema-halls
- Click "Add Cinema Hall"
- Select area
- Fill in contact details
- **Set pricing**: Base, Premium, VIP, Recliner prices
- Save

### 3. Configure Screen/Hall
- Go to http://localhost:3000/screens
- Click "Add Screen"
- Select cinema hall
- Enter screen number and name
- **Set layout**: Rows and columns
- **Configure seat types**:
  - Premium rows: e.g., "D,E,F"
  - VIP rows: e.g., "G,H"
  - Recliner rows: e.g., "I,J"
- Save
- Click "Generate Seats" to create all seats

### 4. Add Movies
- Use Django admin or API
- Add movie details

### 5. Schedule Shows
- Create shows linking movies to screens
- Set date, time, and pricing

### 6. Create Discounts/Offers
- Set up promotional campaigns
- Configure validity periods

### 7. Manage Bookings
- View and manage customer bookings
- Confirm or cancel bookings

---

## API Endpoints

All endpoints available at: http://localhost:8000/api/

- `/areas/` - Areas management
- `/cinema-halls/` - Cinema halls
- `/screens/` - Screens/halls
- `/screens/{id}/generate_seats/` - Generate seats
- `/movies/` - Movies
- `/shows/` - Shows
- `/bookings/` - Bookings
- `/discounts/` - Discounts
- `/special-offers/` - Special offers

Full API documentation in README.md

---

## Troubleshooting

### Backend Issues

**Port already in use**:
```bash
# Kill process on port 8000
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

**Migration errors**:
```bash
python manage.py makemigrations --empty cinema
python manage.py migrate
```

### Frontend Issues

**Port 3000 in use**:
```bash
# Run on different port
npm run dev -- -p 3001
```

**Module not found**:
```bash
rm -rf node_modules package-lock.json
npm install
```

**API connection errors**:
- Check backend is running on port 8000
- Verify `.env.local` has correct API URL
- Check CORS settings in Django

---

## Next Steps

1. Complete remaining frontend pages (movies, shows, bookings)
2. Add authentication
3. Implement seat selection UI
4. Add booking calendar
5. Create reports and analytics
6. Deploy to production

---

## Support

For issues or questions:
- Check Django logs in terminal
- Check browser console for frontend errors
- Verify API responses in Network tab
- Review README.md files in both directories
