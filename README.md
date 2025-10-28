# Cinema Hall Ticket Booking Admin Panel - Backend

A comprehensive Django REST API backend for managing cinema hall ticket bookings. This system allows cinema hall administrators to manage areas, cinema halls, screens, movies, shows, and bookings.

## Features

### Core Functionality
- **Area Management**: Add and manage geographical areas/locations where cinema halls are located
- **Cinema Hall Management**: Manage cinema halls in different areas with default seat pricing
- **Screen Management**: Configure screens/auditoriums with different types (2D, 3D, IMAX, 4DX)
- **Seat Management**: Manage seats with different types (Regular, Premium, VIP, Recliner)
- **Movie Management**: Add and manage movies with details like genre, language, cast, etc.
- **Show Management**: Schedule movie shows with pricing
- **Booking Management**: Handle ticket bookings with seat selection

### Pricing & Promotions
- **Default Seat Pricing**: Set base, premium, VIP, and recliner seat prices per cinema hall
- **Dynamic Pricing**: Customize prices for different seat types per show
- **Discount Management**: Create percentage or fixed-amount discounts with validity periods
- **Special Offers**: Create promotional offers (Early Bird, Weekend, Student, Group bookings, etc.)
- **Flexible Discounts**: Apply discounts to all shows, specific cinema halls, or individual shows
- **Usage Tracking**: Monitor discount usage with optional usage limits

### Admin Features
- Comprehensive Django Admin interface for all models
- Easy area and cinema hall creation with pricing setup
- Bulk seat generation for screens
- Booking confirmation and cancellation
- Discount and special offer management
- Advanced filtering and search capabilities

## Installation

1. **Create a virtual environment**:
```bash
python -m venv venv
```

2. **Activate the virtual environment**:
```bash
# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. **Install dependencies**:
```bash
pip install -r requirements.txt
```

4. **Run migrations**:
```bash
python manage.py makemigrations
python manage.py migrate
```

5. **Create a superuser**:
```bash
python manage.py createsuperuser
```

6. **Run the development server**:
```bash
python manage.py runserver
```

## API Endpoints

### Areas
- `GET /api/areas/` - List all areas
- `POST /api/areas/` - Create a new area
- `GET /api/areas/{id}/` - Get area details
- `PUT /api/areas/{id}/` - Update an area
- `DELETE /api/areas/{id}/` - Delete an area
- `GET /api/areas/{id}/cinema_halls/` - Get all cinema halls in an area

### Cinema Halls
- `GET /api/cinema-halls/` - List all cinema halls
- `POST /api/cinema-halls/` - Create a new cinema hall
- `GET /api/cinema-halls/{id}/` - Get cinema hall details
- `PUT /api/cinema-halls/{id}/` - Update a cinema hall
- `DELETE /api/cinema-halls/{id}/` - Delete a cinema hall
- `GET /api/cinema-halls/{id}/screens/` - Get all screens in a cinema hall

### Screens
- `GET /api/screens/` - List all screens
- `POST /api/screens/` - Create a new screen
- `GET /api/screens/{id}/` - Get screen details
- `PUT /api/screens/{id}/` - Update a screen
- `DELETE /api/screens/{id}/` - Delete a screen
- `GET /api/screens/{id}/seats/` - Get all seats in a screen
- `POST /api/screens/{id}/generate_seats/` - Auto-generate seats for a screen

### Seats
- `GET /api/seats/` - List all seats
- `POST /api/seats/` - Create a new seat
- `GET /api/seats/{id}/` - Get seat details
- `PUT /api/seats/{id}/` - Update a seat
- `DELETE /api/seats/{id}/` - Delete a seat

### Movies
- `GET /api/movies/` - List all movies
- `POST /api/movies/` - Create a new movie
- `GET /api/movies/{id}/` - Get movie details
- `PUT /api/movies/{id}/` - Update a movie
- `DELETE /api/movies/{id}/` - Delete a movie
- `GET /api/movies/{id}/shows/` - Get all shows for a movie

### Shows
- `GET /api/shows/` - List all shows
- `POST /api/shows/` - Create a new show
- `GET /api/shows/{id}/` - Get show details
- `PUT /api/shows/{id}/` - Update a show
- `DELETE /api/shows/{id}/` - Delete a show
- `GET /api/shows/{id}/available_seats/` - Get available seats for a show
- `GET /api/shows/{id}/bookings/` - Get all bookings for a show

### Bookings
- `GET /api/bookings/` - List all bookings
- `POST /api/bookings/` - Create a new booking
- `GET /api/bookings/{id}/` - Get booking details
- `PUT /api/bookings/{id}/` - Update a booking
- `DELETE /api/bookings/{id}/` - Delete a booking
- `POST /api/bookings/{id}/confirm/` - Confirm a booking
- `POST /api/bookings/{id}/cancel/` - Cancel a booking

### Seat Prices
- `GET /api/seat-prices/` - List all seat prices
- `POST /api/seat-prices/` - Create seat pricing
- `GET /api/seat-prices/{id}/` - Get seat price details
- `PUT /api/seat-prices/{id}/` - Update seat price
- `DELETE /api/seat-prices/{id}/` - Delete seat price

### Discounts
- `GET /api/discounts/` - List all discounts
- `POST /api/discounts/` - Create a new discount
- `GET /api/discounts/{id}/` - Get discount details
- `PUT /api/discounts/{id}/` - Update a discount
- `DELETE /api/discounts/{id}/` - Delete a discount
- `GET /api/discounts/active/` - Get all currently valid discounts
- `POST /api/discounts/{id}/apply/` - Apply discount to a price

### Special Offers
- `GET /api/special-offers/` - List all special offers
- `POST /api/special-offers/` - Create a new special offer
- `GET /api/special-offers/{id}/` - Get special offer details
- `PUT /api/special-offers/{id}/` - Update a special offer
- `DELETE /api/special-offers/{id}/` - Delete a special offer
- `GET /api/special-offers/active/` - Get all currently valid offers
- `GET /api/special-offers/today/` - Get all offers applicable today
- `GET /api/special-offers/{id}/applicable_shows/` - Get shows where offer applies

## Admin Panel

Access the Django admin panel at `http://localhost:8000/admin/`

The admin panel provides:
- User-friendly interfaces for all models
- Advanced filtering and search
- Inline editing for related models
- Bulk actions
- Custom actions for bookings (confirm/cancel)

## Database Models

### Area
- Geographical location information
- City, state, pincode
- Can have multiple cinema halls

### CinemaHall
- Belongs to an area
- Contact information
- Facilities
- Default seat pricing (base, premium, VIP, recliner)
- Multiple screens

### Screen
- Belongs to a cinema hall
- Screen type (2D, 3D, IMAX, 4DX)
- Seating configuration
- Multiple seats

### Seat
- Belongs to a screen
- Row and seat number
- Seat type (Regular, Premium, VIP, Recliner)
- Availability status

### Movie
- Movie information
- Genre, language, duration
- Cast and crew
- Rating and poster

### Show
- Movie screening
- Date and time
- Screen assignment
- Pricing
- Seat availability

### Booking
- Customer information
- Show and seat selection
- Payment details
- Booking status

### SeatPrice
- Pricing for different seat types
- Per show configuration

### Discount
- Percentage or fixed amount discounts
- Applicable to all shows, specific cinema halls, or individual shows
- Validity period with start and end dates
- Optional usage limits
- Automatic validation

### SpecialOffer
- Promotional offers (Early Bird, Weekend, Student, etc.)
- Cinema hall specific
- Discount percentage
- Applicable to specific seat types
- Day-based applicability (e.g., weekends only)
- Minimum ticket requirements
- Terms and conditions

## Usage Example

1. **Create an Area**:
```json
POST /api/areas/
{
  "name": "Downtown",
  "city": "Kathmandu",
  "state": "Bagmati",
  "pincode": "44600",
  "description": "Central business district"
}
```

2. **Create a Cinema Hall with Pricing**:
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

3. **Create a Screen**:
```json
POST /api/screens/
{
  "cinema_hall": 1,
  "screen_number": 1,
  "name": "Audi 1",
  "screen_type": "3D",
  "total_seats": 150,
  "rows": 10,
  "columns": 15
}
```

4. **Generate Seats**:
```bash
POST /api/screens/1/generate_seats/
```

5. **Create a Discount**:
```json
POST /api/discounts/
{
  "name": "New Year Special",
  "description": "20% off on all bookings",
  "discount_type": "PERCENTAGE",
  "discount_value": 20,
  "applicable_to": "CINEMA_HALL",
  "cinema_hall": 1,
  "valid_from": "2025-01-01T00:00:00Z",
  "valid_until": "2025-01-07T23:59:59Z",
  "max_usage": 100
}
```

6. **Create a Special Offer**:
```json
POST /api/special-offers/
{
  "name": "Weekend Bonanza",
  "description": "15% off on weekend shows",
  "offer_type": "WEEKEND",
  "cinema_hall": 1,
  "discount_percentage": 15,
  "applicable_seat_types": "REGULAR,PREMIUM",
  "valid_from": "2025-01-01T00:00:00Z",
  "valid_until": "2025-03-31T23:59:59Z",
  "min_tickets": 2,
  "applicable_days": "Saturday,Sunday",
  "terms_and_conditions": "Valid only on weekend shows. Minimum 2 tickets required."
}
```

## Key Features Explained

### Pricing System
When you create a cinema hall, you set default prices for all seat types:
- **Base Seat Price**: For regular seats
- **Premium Seat Price**: For premium seats
- **VIP Seat Price**: For VIP seats
- **Recliner Seat Price**: For recliner seats

These prices can be:
- **Modified per show** using the SeatPrice model
- **Discounted** using the Discount system
- **Promoted** using Special Offers

### Discount Management
Discounts can be:
- **Percentage-based** (e.g., 20% off) or **Fixed amount** (e.g., Rs. 50 off)
- Applied to **all shows**, **specific cinema halls**, or **individual shows**
- Time-limited with **validity periods**
- Usage-limited with **maximum usage counts**

### Special Offers
Special offers provide flexible promotional campaigns:
- **Offer Types**: Early Bird, Weekend, Holiday, Student, Senior Citizen, Group Booking
- **Day-specific**: Apply only on certain days (e.g., weekends)
- **Seat-specific**: Apply to specific seat types
- **Minimum requirements**: Require minimum number of tickets
- **Show-specific**: Can be linked to specific shows

## Security Notes

- Change the `SECRET_KEY` in `config/settings.py` for production
- Set `DEBUG = False` in production
- Configure `ALLOWED_HOSTS` properly
- Use environment variables for sensitive data
- Set up proper CORS settings for production

## License

This project is for educational purposes.
