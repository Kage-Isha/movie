from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.contrib.auth.models import User


class Area(models.Model):
    """
    Represents a geographical area/location in Kathmandu District, Nepal.
    All cinema halls are in Kathmandu District (pincode: 44600).
    """
    name = models.CharField(max_length=200, unique=True, help_text="Area name (e.g., Thamel, Durbar Marg)")
    description = models.TextField(blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']
        verbose_name_plural = 'Areas'

    def __str__(self):
        return f"{self.name}, Kathmandu"
    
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


class CinemaHall(models.Model):
    """
    Represents a cinema hall/theater in a specific area.
    """
    FACILITY_CHOICES = [
        ('FOOD_COURT', 'Food Court'),
        ('FOOD_COURT_PARKING', 'Food Court with Parking'),
    ]
    
    name = models.CharField(max_length=200)
    area = models.ForeignKey(Area, on_delete=models.CASCADE, related_name='cinema_halls')
    phone = models.CharField(max_length=15)
    email = models.EmailField()
    total_halls = models.IntegerField(default=1, validators=[MinValueValidator(1)], help_text="Total number of halls/screens")
    facilities = models.CharField(max_length=50, choices=FACILITY_CHOICES, blank=True, null=True)
    extra_facilities = models.TextField(blank=True, null=True, help_text="Additional facilities (comma-separated)")
    
    # Default pricing for seat types
    base_seat_price = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        validators=[MinValueValidator(0)],
        help_text="Default price for regular seats",
        default=0
    )
    vip_seat_price = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        validators=[MinValueValidator(0)],
        help_text="Default price for VIP seats",
        default=0
    )
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']
        unique_together = ['name', 'area']

    def __str__(self):
        return f"{self.name} - {self.area.name}"
    
    def get_all_facilities(self):
        """Get combined list of standard and extra facilities"""
        all_facilities = []
        if self.facilities:
            all_facilities.append(dict(self.FACILITY_CHOICES).get(self.facilities, self.facilities))
        if self.extra_facilities:
            all_facilities.extend([f.strip() for f in self.extra_facilities.split(',') if f.strip()])
        return ', '.join(all_facilities) if all_facilities else 'None'


class Screen(models.Model):
    """
    Represents a screen/auditorium/hall within a cinema hall.
    """
    SCREEN_TYPE_CHOICES = [
        ('2D', '2D'),
        ('3D', '3D'),
        ('IMAX', 'IMAX'),
        ('4DX', '4DX'),
    ]

    cinema_hall = models.ForeignKey(CinemaHall, on_delete=models.CASCADE, related_name='screens')
    screen_number = models.IntegerField(validators=[MinValueValidator(1)])
    name = models.CharField(max_length=100, help_text="Hall/Screen name (e.g., Audi 1, Hall A)")
    screen_type = models.CharField(max_length=10, choices=SCREEN_TYPE_CHOICES, default='2D')
    total_seats = models.IntegerField(validators=[MinValueValidator(1)])
    rows = models.IntegerField(validators=[MinValueValidator(1)], help_text="Number of rows in the hall")
    columns = models.IntegerField(validators=[MinValueValidator(1)], help_text="Number of seats per row")
    
    # Seat layout configuration
    vip_rows = models.CharField(
        max_length=200, 
        blank=True, 
        null=True,
        help_text="Comma-separated row letters/numbers for VIP seats (e.g., D,E,F)"
    )
    column_separation = models.IntegerField(
        blank=True,
        null=True,
        validators=[MinValueValidator(1)],
        help_text="Section size for dividing seats (e.g., 7 creates sections of 7 seats)"
    )
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['cinema_hall', 'screen_number']
        unique_together = ['cinema_hall', 'screen_number']

    def __str__(self):
        return f"{self.cinema_hall.name} - {self.name}"
    
    def get_seat_type_for_row(self, row):
        """Determine seat type based on row configuration"""
        if self.vip_rows and row in [r.strip() for r in self.vip_rows.split(',')]:
            return 'VIP'
        else:
            return 'REGULAR'


class Seat(models.Model):
    """
    Represents individual seats in a screen.
    """
    SEAT_TYPE_CHOICES = [
        ('REGULAR', 'Regular'),
        ('VIP', 'VIP'),
    ]

    screen = models.ForeignKey(Screen, on_delete=models.CASCADE, related_name='seats')
    row = models.CharField(max_length=5)
    seat_number = models.IntegerField(validators=[MinValueValidator(1)])
    seat_type = models.CharField(max_length=10, choices=SEAT_TYPE_CHOICES, default='REGULAR')
    is_available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['screen', 'row', 'seat_number']
        unique_together = ['screen', 'row', 'seat_number']

    def __str__(self):
        return f"{self.screen} - {self.row}{self.seat_number}"


class Movie(models.Model):
    """
    Represents a movie that can be shown in cinema halls.
    """
    GENRE_CHOICES = [
        ('ACTION', 'Action'),
        ('COMEDY', 'Comedy'),
        ('DRAMA', 'Drama'),
        ('HORROR', 'Horror'),
        ('ROMANCE', 'Romance'),
        ('THRILLER', 'Thriller'),
        ('SCI-FI', 'Science Fiction'),
        ('ANIMATION', 'Animation'),
    ]

    LANGUAGE_CHOICES = [
        ('ENGLISH', 'English'),
        ('HINDI', 'Hindi'),
        ('NEPALI', 'Nepali'),
        ('TAMIL', 'Tamil'),
        ('TELUGU', 'Telugu'),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField()
    genre = models.CharField(max_length=20, choices=GENRE_CHOICES)
    language = models.CharField(max_length=20, choices=LANGUAGE_CHOICES)
    duration = models.IntegerField(help_text="Duration in minutes", validators=[MinValueValidator(1)])
    release_date = models.DateField()
    director = models.CharField(max_length=100)
    cast = models.TextField(help_text="Comma-separated cast members", blank=True, null=True)
    rating = models.DecimalField(max_digits=3, decimal_places=1, validators=[MinValueValidator(0), MaxValueValidator(10)], null=True, blank=True)
    poster = models.ImageField(upload_to='movie_posters/', null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-release_date', 'title']

    def __str__(self):
        return f"{self.title} ({self.language})"


class Show(models.Model):
    """
    Represents a movie show/screening in a specific screen.
    """
    movie = models.ForeignKey(Movie, on_delete=models.CASCADE, related_name='shows')
    screen = models.ForeignKey(Screen, on_delete=models.CASCADE, related_name='shows')
    show_date = models.DateField()
    show_time = models.TimeField()
    base_price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    available_seats = models.IntegerField(validators=[MinValueValidator(0)])
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['show_date', 'show_time']
        unique_together = ['screen', 'show_date', 'show_time']

    def __str__(self):
        return f"{self.movie.title} - {self.screen} - {self.show_date} {self.show_time}"


class Booking(models.Model):
    """
    Represents a ticket booking made by a customer.
    """
    BOOKING_STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('CONFIRMED', 'Confirmed'),
        ('CANCELLED', 'Cancelled'),
    ]

    booking_id = models.CharField(max_length=20, unique=True, editable=False)
    show = models.ForeignKey(Show, on_delete=models.CASCADE, related_name='bookings')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bookings', null=True, blank=True)
    customer_name = models.CharField(max_length=100)
    customer_email = models.EmailField()
    customer_phone = models.CharField(max_length=15)
    seats = models.ManyToManyField(Seat, related_name='bookings')
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    booking_status = models.CharField(max_length=10, choices=BOOKING_STATUS_CHOICES, default='PENDING')
    payment_method = models.CharField(max_length=50, blank=True, null=True)
    booking_date = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-booking_date']

    def __str__(self):
        return f"{self.booking_id} - {self.customer_name}"

    def save(self, *args, **kwargs):
        if not self.booking_id:
            # Generate unique booking ID
            import random
            import string
            self.booking_id = ''.join(random.choices(string.ascii_uppercase + string.digits, k=10))
        super().save(*args, **kwargs)


class SeatPrice(models.Model):
    """
    Represents pricing for different seat types in a show.
    """
    show = models.ForeignKey(Show, on_delete=models.CASCADE, related_name='seat_prices')
    seat_type = models.CharField(max_length=10, choices=Seat.SEAT_TYPE_CHOICES)
    price = models.DecimalField(max_digits=10, decimal_places=2, validators=[MinValueValidator(0)])
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['show', 'seat_type']

    def __str__(self):
        return f"{self.show} - {self.seat_type}: {self.price}"


class Discount(models.Model):
    """
    Represents discounts that can be applied to cinema halls or specific shows.
    """
    DISCOUNT_TYPE_CHOICES = [
        ('PERCENTAGE', 'Percentage'),
        ('FIXED', 'Fixed Amount'),
    ]
    
    APPLICABLE_TO_CHOICES = [
        ('ALL', 'All Shows'),
        ('SPECIFIC_SHOW', 'Specific Show'),
        ('CINEMA_HALL', 'Cinema Hall'),
    ]
    
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True, null=True)
    discount_type = models.CharField(max_length=20, choices=DISCOUNT_TYPE_CHOICES, default='PERCENTAGE')
    discount_value = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        validators=[MinValueValidator(0)],
        help_text="Percentage (0-100) or fixed amount"
    )
    applicable_to = models.CharField(max_length=20, choices=APPLICABLE_TO_CHOICES, default='ALL')
    cinema_hall = models.ForeignKey(CinemaHall, on_delete=models.CASCADE, related_name='discounts', null=True, blank=True)
    show = models.ForeignKey(Show, on_delete=models.CASCADE, related_name='discounts', null=True, blank=True)
    
    # Validity period
    valid_from = models.DateTimeField()
    valid_until = models.DateTimeField()
    
    # Usage limits
    max_usage = models.IntegerField(
        validators=[MinValueValidator(1)],
        null=True,
        blank=True,
        help_text="Maximum number of times this discount can be used (leave empty for unlimited)"
    )
    current_usage = models.IntegerField(default=0)
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} - {self.discount_value}{'%' if self.discount_type == 'PERCENTAGE' else ''}"
    
    def is_valid(self):
        """Check if discount is currently valid"""
        from django.utils import timezone
        now = timezone.now()
        if not self.is_active:
            return False
        if now < self.valid_from or now > self.valid_until:
            return False
        if self.max_usage and self.current_usage >= self.max_usage:
            return False
        return True
    
    def calculate_discounted_price(self, original_price):
        """Calculate price after applying discount"""
        if self.discount_type == 'PERCENTAGE':
            discount_amount = (original_price * self.discount_value) / 100
            return max(0, original_price - discount_amount)
        else:  # FIXED
            return max(0, original_price - self.discount_value)


class SpecialOffer(models.Model):
    """
    Represents special offers and promotions for cinema halls.
    """
    OFFER_TYPE_CHOICES = [
        ('EARLY_BIRD', 'Early Bird'),
        ('WEEKEND', 'Weekend Special'),
        ('HOLIDAY', 'Holiday Offer'),
        ('STUDENT', 'Student Discount'),
        ('SENIOR', 'Senior Citizen'),
        ('GROUP', 'Group Booking'),
        ('CUSTOM', 'Custom Offer'),
    ]
    
    name = models.CharField(max_length=200)
    description = models.TextField()
    offer_type = models.CharField(max_length=20, choices=OFFER_TYPE_CHOICES, default='CUSTOM')
    cinema_hall = models.ForeignKey(CinemaHall, on_delete=models.CASCADE, related_name='special_offers')
    
    # Discount details
    discount_percentage = models.DecimalField(
        max_digits=5, 
        decimal_places=2, 
        validators=[MinValueValidator(0), MaxValueValidator(100)],
        help_text="Discount percentage (0-100)"
    )
    
    # Applicable seat types
    applicable_seat_types = models.CharField(
        max_length=200,
        help_text="Comma-separated seat types (e.g., REGULAR,PREMIUM)",
        blank=True,
        null=True
    )
    
    # Validity period
    valid_from = models.DateTimeField()
    valid_until = models.DateTimeField()
    is_lifetime = models.BooleanField(default=False, help_text="If true, offer never expires")
    
    # Conditions
    min_tickets = models.IntegerField(
        validators=[MinValueValidator(1)],
        default=1,
        help_text="Minimum number of tickets required"
    )
    applicable_days = models.CharField(
        max_length=100,
        help_text="Comma-separated days (e.g., Monday,Tuesday,Saturday)",
        blank=True,
        null=True
    )
    applicable_shows = models.ManyToManyField(Show, related_name='special_offers', blank=True)
    
    terms_and_conditions = models.TextField(blank=True, null=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} - {self.cinema_hall.name}"
    
    def is_valid(self):
        """Check if offer is currently valid"""
        from django.utils import timezone
        now = timezone.now()
        if not self.is_active:
            return False
        if now < self.valid_from or now > self.valid_until:
            return False
        return True
    
    def is_applicable_today(self):
        """Check if offer is applicable today"""
        from datetime import datetime
        if not self.applicable_days:
            return True
        today = datetime.now().strftime('%A')
        applicable_days_list = [day.strip() for day in self.applicable_days.split(',')]
        return today in applicable_days_list
