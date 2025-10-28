# Hall/Screen Setup Guide

## Overview
This guide explains how to set up halls (screens) in your cinema with proper seat distribution.

## Step-by-Step Process

### 1. Create an Area
First, create a geographical area where your cinema is located:
```json
POST /api/areas/
{
  "name": "Downtown",
  "city": "Kathmandu",
  "state": "Bagmati",
  "pincode": "44600"
}
```

### 2. Create a Cinema Hall with Pricing
Create your cinema hall and set default seat prices:
```json
POST /api/cinema-halls/
{
  "name": "QFX Cinemas",
  "area": 1,
  "address": "Civil Mall, Sundhara",
  "phone": "01-4444444",
  "email": "info@qfxcinemas.com",
  "total_screens": 5,
  "facilities": "Parking, Food Court, 3D, Dolby Atmos",
  "base_seat_price": 250.00,
  "premium_seat_price": 400.00,
  "vip_seat_price": 600.00,
  "recliner_seat_price": 800.00
}
```

### 3. Create a Hall/Screen with Seat Layout
When creating a hall, you specify:
- **Rows**: Number of rows (e.g., 10 rows labeled A-J)
- **Columns**: Number of seats per row (e.g., 15 seats per row)
- **Seat Distribution**: Which rows should be premium, VIP, or recliner

```json
POST /api/screens/
{
  "cinema_hall": 1,
  "screen_number": 1,
  "name": "Audi 1",
  "screen_type": "3D",
  "rows": 10,
  "columns": 15,
  "premium_rows": "D,E,F",
  "vip_rows": "G,H",
  "recliner_rows": "I,J"
}
```

**Seat Layout Explanation:**
- Rows A, B, C → Regular seats (45 seats)
- Rows D, E, F → Premium seats (45 seats)
- Rows G, H → VIP seats (30 seats)
- Rows I, J → Recliner seats (30 seats)
- **Total: 150 seats**

### 4. Generate Seats Automatically
After creating the hall, generate all seats with proper seat types:
```bash
POST /api/screens/1/generate_seats/
```

**Response:**
```json
{
  "message": "Successfully generated 150 seats",
  "total_seats": 150,
  "seat_distribution": {
    "REGULAR": 45,
    "PREMIUM": 45,
    "VIP": 30,
    "RECLINER": 30
  },
  "layout": {
    "rows": 10,
    "columns": 15,
    "premium_rows": "D,E,F",
    "vip_rows": "G,H",
    "recliner_rows": "I,J"
  }
}
```

## Admin Panel Setup

### Using Django Admin

1. **Login to Admin Panel**: http://localhost:8000/admin/

2. **Add Area**:
   - Go to "Areas" → "Add Area"
   - Fill in name, city, state, pincode
   - Save

3. **Add Cinema Hall**:
   - Go to "Cinema Halls" → "Add Cinema Hall"
   - Select the area
   - Fill in contact details
   - **Set default seat prices** for all seat types
   - Save

4. **Add Hall/Screen**:
   - Go to "Screens" → "Add Screen"
   - Select cinema hall
   - Enter screen number and name
   - **Seating Layout Configuration**:
     - Enter number of rows (e.g., 10)
     - Enter seats per row (e.g., 15)
     - Total seats auto-calculates (10 × 15 = 150)
   - **Seat Type Distribution**:
     - Premium rows: Enter row letters separated by commas (e.g., "D,E,F")
     - VIP rows: Enter row letters (e.g., "G,H")
     - Recliner rows: Enter row letters (e.g., "I,J")
     - Rows not specified will be regular seats
   - Save

5. **Generate Seats**:
   - Use the API endpoint or create seats manually
   - Seats will automatically get the correct type based on their row

## Example Layouts

### Small Hall (80 seats)
```
Rows: 8 (A-H)
Columns: 10
Layout:
- A, B, C, D → Regular (40 seats)
- E, F → Premium (20 seats)
- G, H → VIP (20 seats)

Configuration:
premium_rows: "E,F"
vip_rows: "G,H"
```

### Medium Hall (150 seats)
```
Rows: 10 (A-J)
Columns: 15
Layout:
- A, B, C → Regular (45 seats)
- D, E, F → Premium (45 seats)
- G, H → VIP (30 seats)
- I, J → Recliner (30 seats)

Configuration:
premium_rows: "D,E,F"
vip_rows: "G,H"
recliner_rows: "I,J"
```

### Large Hall (300 seats)
```
Rows: 15 (A-O)
Columns: 20
Layout:
- A, B, C, D, E → Regular (100 seats)
- F, G, H, I, J → Premium (100 seats)
- K, L, M → VIP (60 seats)
- N, O → Recliner (40 seats)

Configuration:
premium_rows: "F,G,H,I,J"
vip_rows: "K,L,M"
recliner_rows: "N,O"
```

## Key Features

### 1. Flexible Seat Distribution
- Specify which rows should have which seat types
- Mix and match as needed
- Rows not specified default to regular seats

### 2. Automatic Seat Generation
- System creates all seats based on rows × columns
- Automatically assigns correct seat type to each row
- Provides summary of seat distribution

### 3. Cinema Hall Organization
- Each hall belongs to a specific cinema
- Halls are numbered and named (e.g., "Audi 1", "Hall A")
- Easy to manage multiple halls per cinema

### 4. Pricing Integration
- Default prices set at cinema hall level
- Can be customized per show
- Different prices for different seat types

## API Endpoints

- `GET /api/cinema-halls/{id}/screens/` - Get all halls in a cinema
- `POST /api/screens/` - Create a new hall
- `GET /api/screens/{id}/` - Get hall details with seat summary
- `POST /api/screens/{id}/generate_seats/` - Generate seats with layout
- `GET /api/screens/{id}/seats/` - Get all seats in a hall
- `PATCH /api/screens/{id}/` - Update hall configuration

## Tips

1. **Plan Your Layout**: Decide seat distribution before creating the hall
2. **Use Row Letters**: Use A, B, C... for rows (system auto-generates)
3. **Test First**: Create a small test hall to verify layout
4. **Update Anytime**: You can regenerate seats if you change the layout
5. **Check Summary**: Use the seat_type_summary field to verify distribution
