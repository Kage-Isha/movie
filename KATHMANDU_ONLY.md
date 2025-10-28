# Kathmandu District-Only System Configuration

## Overview
The cinema booking system has been configured specifically for Kathmandu District, Nepal. All cinema halls and areas are in Kathmandu District with pincode 44600.

---

## Changes Made

### Backend (Django)

#### 1. Area Model (`cinema/models.py`)
**Removed fields:**
- `city` (database field removed)
- `state` (database field removed)
- `pincode` (database field removed)

**Added properties:**
```python
@property
def city(self):
    return "Kathmandu"

@property
def state(self):
    return "Bagmati"

@property
def country(self):
    return "Nepal"

@property
def pincode(self):
    return "44600"
```

**Benefits:**
- Simplified data entry
- No need to repeatedly enter city/state
- Consistent location data
- Properties maintain API compatibility

#### 2. Serializer (`cinema/serializers.py`)
```python
class AreaSerializer(serializers.ModelSerializer):
    city = serializers.ReadOnlyField()
    state = serializers.ReadOnlyField()
    country = serializers.ReadOnlyField()
    pincode = serializers.ReadOnlyField()
```

**API Response includes:**
- `city`: "Kathmandu" (read-only)
- `state`: "Bagmati" (read-only)
- `country`: "Nepal" (read-only)
- `pincode`: "44600" (read-only)

#### 3. Admin Interface (`cinema/admin.py`)
- Removed city, state, and pincode from list display
- Removed all location-based filters
- Updated fieldsets with description: "All areas are in Kathmandu District, Nepal (Pincode: 44600)"
- Simplified search to name only

#### 4. Migrations
Created: 
- `0004_simplify_area_kathmandu_only.py` - Removes city and state fields
- `0005_remove_pincode_field.py` - Removes pincode field

---

### Frontend (Next.js)

#### 1. Area Form (`app/areas/page.tsx`)
**Removed fields:**
- City input field
- State input field
- Pincode input field

**Added:**
- Information banner: "Kathmandu District, Nepal (Pincode: 44600)"

**Remaining fields:**
- Area Name (e.g., Thamel, Durbar Marg)
- Description (optional)
- Active status

#### 2. Display Updates
Area cards now show:
```
Area Name
Kathmandu, Nepal
```

#### 3. TypeScript Types (`types/index.ts`)
Updated with comments:
```typescript
export interface Area {
  city: string; // Always "Kathmandu"
  state: string; // Always "Bagmati"
  country: string; // Always "Nepal"
  pincode: string; // Always "44600"
  // ... other fields
}
```

---

## Example Areas in Kathmandu District

Popular areas to add (all in pincode 44600):
- **Thamel** - Tourist hub
- **Durbar Marg** - Commercial center
- **New Baneshwor** - Business district
- **Kamaladi** - Shopping area
- **Lazimpat** - Diplomatic zone
- **Maharajgunj** - Residential area
- **Pulchowk** - Educational hub
- **Jawalakhel** - Cultural center
- **Baluwatar** - Government area
- **Chabahil** - Religious site area

---

## Database Migration

### To apply changes:
```bash
cd c:\Users\Acer\Desktop\dp
python manage.py migrate
```

### What happens:
1. Removes `city` column from `cinema_area` table
2. Removes `state` column from `cinema_area` table
3. Removes `pincode` column from `cinema_area` table
4. Updates model metadata

### Existing data:
- All existing area records will lose city/state/pincode data
- Properties will return "Kathmandu", "Bagmati", "Nepal", and "44600" for all areas
- No data loss for area names or descriptions

---

## API Behavior

### Creating an Area
**Request:**
```json
POST /api/areas/
{
  "name": "Thamel",
  "description": "Tourist hub with restaurants and shops"
}
```

**Response:**
```json
{
  "id": 1,
  "name": "Thamel",
  "city": "Kathmandu",
  "state": "Bagmati",
  "country": "Nepal",
  "pincode": "44600",
  "description": "Tourist hub with restaurants and shops",
  "is_active": true,
  "cinema_halls_count": 0,
  "created_at": "2025-10-28T11:30:00Z",
  "updated_at": "2025-10-28T11:30:00Z"
}
```

### Listing Areas
```json
GET /api/areas/

[
  {
    "id": 1,
    "name": "Thamel",
    "city": "Kathmandu",
    "state": "Bagmati",
    "country": "Nepal",
    "pincode": "44600",
    ...
  }
]
```

---

## Frontend Usage

### Adding an Area
1. Navigate to Areas page
2. Click "Add Area"
3. Enter:
   - Area Name (e.g., "Thamel")
   - Description (optional)
4. Save

**Note:** City, state, country, and pincode are automatically set to Kathmandu, Bagmati, Nepal, 44600

### Display
All areas show as:
```
[Area Name], Kathmandu
```

Cinema halls show as:
```
[Hall Name]
[Area Name], Kathmandu
```

---

## Benefits

### 1. Simplified Data Entry
- No need to enter city/state/pincode repeatedly
- Fastest area creation - just enter name
- Zero room for typos or inconsistencies

### 2. Data Consistency
- All areas guaranteed to be in Kathmandu District (44600)
- No mixed location data
- Clean, uniform location information

### 3. Reduced Database Size
- Three fewer columns in Area table
- Smaller database footprint
- Faster queries

### 4. Better UX
- Clearer forms
- Less confusion for users
- Focused on relevant information (area name, pincode)

### 5. Scalability
- Easy to extend to other cities later
- Can add city field back if needed
- Properties maintain backward compatibility

---

## Future Expansion

If you need to expand to other cities:

### Option 1: Add City Field Back
```python
city = models.CharField(max_length=100, default='Kathmandu')
```

### Option 2: Multi-City Support
```python
CITY_CHOICES = [
    ('KATHMANDU', 'Kathmandu'),
    ('POKHARA', 'Pokhara'),
    ('LALITPUR', 'Lalitpur'),
]
city = models.CharField(max_length=20, choices=CITY_CHOICES, default='KATHMANDU')
```

### Option 3: Separate City Model
```python
class City(models.Model):
    name = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    country = models.CharField(max_length=100)

class Area(models.Model):
    city = models.ForeignKey(City, on_delete=models.CASCADE)
    name = models.CharField(max_length=200)
```

---

## Testing Checklist

- [ ] Create new area without city/state fields
- [ ] Verify area displays "Kathmandu, Nepal"
- [ ] Check API returns city/state/country properties
- [ ] Verify cinema halls show correct location
- [ ] Test area search and filtering
- [ ] Confirm admin interface works correctly
- [ ] Check existing areas after migration

---

## Summary

The system is now optimized for Kathmandu District-only operations:
- ✅ Ultra-simplified Area model (only name + description)
- ✅ Automatic city/state/country/pincode assignment
- ✅ Cleanest possible forms and UI
- ✅ Backward compatible API
- ✅ Migrations ready to apply

All areas are now in **Kathmandu District, Bagmati, Nepal (Pincode: 44600)** by default!
