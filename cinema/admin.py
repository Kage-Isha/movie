from django.contrib import admin
from .models import Area, CinemaHall, Screen, Seat, Movie, Show, Booking, SeatPrice, Discount, SpecialOffer


@admin.register(Area)
class AreaAdmin(admin.ModelAdmin):
    list_display = ['name', 'is_active', 'created_at']
    list_filter = ['is_active']
    search_fields = ['name']
    list_editable = ['is_active']
    ordering = ['name']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('Area Information', {
            'fields': ('name',),
            'description': 'All areas are in Kathmandu District, Nepal (Pincode: 44600)'
        }),
        ('Additional Information', {
            'fields': ('description', 'is_active')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(CinemaHall)
class CinemaHallAdmin(admin.ModelAdmin):
    list_display = ['name', 'area', 'phone', 'base_seat_price', 'vip_seat_price', 'is_active', 'created_at']
    list_filter = ['is_active', 'area']
    search_fields = ['name', 'area__name', 'phone', 'email']
    list_editable = ['is_active']
    ordering = ['name']
    readonly_fields = ['created_at', 'updated_at']
    autocomplete_fields = ['area']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('name', 'area')
        }),
        ('Contact Details', {
            'fields': ('phone', 'email')
        }),
        ('Cinema Details', {
            'fields': ('total_halls', 'facilities', 'extra_facilities', 'is_active')
        }),
        ('Default Seat Pricing', {
            'fields': ('base_seat_price', 'vip_seat_price'),
            'description': 'Set default prices for regular and VIP seats in this cinema hall'
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


class SeatInline(admin.TabularInline):
    model = Seat
    extra = 0
    fields = ['row', 'seat_number', 'seat_type', 'is_available']


@admin.register(Screen)
class ScreenAdmin(admin.ModelAdmin):
    list_display = ['cinema_hall', 'screen_number', 'name', 'screen_type', 'rows', 'columns', 'total_seats', 'is_active']
    list_filter = ['is_active', 'screen_type', 'cinema_hall']
    search_fields = ['name', 'cinema_hall__name']
    list_editable = ['is_active']
    ordering = ['cinema_hall', 'screen_number']
    readonly_fields = ['created_at', 'updated_at']
    inlines = [SeatInline]
    
    fieldsets = (
        ('Hall/Screen Information', {
            'fields': ('cinema_hall', 'screen_number', 'name', 'screen_type'),
            'description': 'Basic information about this hall/screen in the cinema'
        }),
        ('Seating Layout Configuration', {
            'fields': ('rows', 'columns', 'total_seats'),
            'description': 'Define the number of rows and seats per row. Total seats will be rows × columns.'
        }),
        ('Seat Type Distribution', {
            'fields': ('vip_rows',),
            'description': 'Specify which rows should have VIP seats. Use row letters (e.g., "D,E,F" for rows D, E, and F). Rows not specified will be regular seats.'
        }),
        ('Status', {
            'fields': ('is_active',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def save_model(self, request, obj, form, change):
        """Auto-calculate total seats if not set"""
        if obj.rows and obj.columns:
            obj.total_seats = obj.rows * obj.columns
        super().save_model(request, obj, form, change)


@admin.register(Seat)
class SeatAdmin(admin.ModelAdmin):
    list_display = ['screen', 'row', 'seat_number', 'seat_type', 'is_available']
    list_filter = ['seat_type', 'is_available', 'screen__cinema_hall']
    search_fields = ['screen__name', 'row']
    list_editable = ['is_available']
    ordering = ['screen', 'row', 'seat_number']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(Movie)
class MovieAdmin(admin.ModelAdmin):
    list_display = ['title', 'genre', 'language', 'duration', 'release_date', 'rating', 'is_active']
    list_filter = ['is_active', 'genre', 'language', 'release_date']
    search_fields = ['title', 'director', 'cast']
    list_editable = ['is_active']
    ordering = ['-release_date', 'title']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('Movie Information', {
            'fields': ('title', 'description', 'genre', 'language', 'duration')
        }),
        ('Release & Credits', {
            'fields': ('release_date', 'director', 'cast', 'rating')
        }),
        ('Media', {
            'fields': ('poster', 'is_active')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


class SeatPriceInline(admin.TabularInline):
    model = SeatPrice
    extra = 1
    fields = ['seat_type', 'price']


@admin.register(Show)
class ShowAdmin(admin.ModelAdmin):
    list_display = ['movie', 'screen', 'show_date', 'show_time', 'base_price', 'available_seats', 'is_active']
    list_filter = ['is_active', 'show_date', 'screen__cinema_hall']
    search_fields = ['movie__title', 'screen__name']
    list_editable = ['is_active']
    ordering = ['show_date', 'show_time']
    readonly_fields = ['created_at', 'updated_at']
    date_hierarchy = 'show_date'
    inlines = [SeatPriceInline]
    
    fieldsets = (
        ('Show Details', {
            'fields': ('movie', 'screen', 'show_date', 'show_time')
        }),
        ('Pricing & Availability', {
            'fields': ('base_price', 'available_seats', 'is_active')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ['booking_id', 'customer_name', 'show', 'total_amount', 'booking_status', 'booking_date']
    list_filter = ['booking_status', 'booking_date', 'show__show_date']
    search_fields = ['booking_id', 'customer_name', 'customer_email', 'customer_phone']
    readonly_fields = ['booking_id', 'booking_date', 'updated_at']
    ordering = ['-booking_date']
    date_hierarchy = 'booking_date'
    filter_horizontal = ['seats']
    
    fieldsets = (
        ('Booking Information', {
            'fields': ('booking_id', 'show', 'user')
        }),
        ('Customer Details', {
            'fields': ('customer_name', 'customer_email', 'customer_phone')
        }),
        ('Booking Details', {
            'fields': ('seats', 'total_amount', 'booking_status', 'payment_method')
        }),
        ('Timestamps', {
            'fields': ('booking_date', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(SeatPrice)
class SeatPriceAdmin(admin.ModelAdmin):
    list_display = ['show', 'seat_type', 'price']
    list_filter = ['seat_type', 'show__show_date']
    search_fields = ['show__movie__title']
    ordering = ['show', 'seat_type']
    readonly_fields = ['created_at', 'updated_at']


@admin.register(Discount)
class DiscountAdmin(admin.ModelAdmin):
    list_display = ['name', 'discount_type', 'discount_value', 'applicable_to', 'cinema_hall', 'valid_from', 'valid_until', 'is_active']
    list_filter = ['is_active', 'discount_type', 'applicable_to', 'cinema_hall']
    search_fields = ['name', 'description']
    list_editable = ['is_active']
    ordering = ['-created_at']
    readonly_fields = ['current_usage', 'created_at', 'updated_at']
    date_hierarchy = 'valid_from'
    
    fieldsets = (
        ('Discount Information', {
            'fields': ('name', 'description', 'discount_type', 'discount_value')
        }),
        ('Applicability', {
            'fields': ('applicable_to', 'cinema_hall', 'show')
        }),
        ('Validity Period', {
            'fields': ('valid_from', 'valid_until', 'is_active')
        }),
        ('Usage Limits', {
            'fields': ('max_usage', 'current_usage')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    def get_form(self, request, obj=None, **kwargs):
        form = super().get_form(request, obj, **kwargs)
        # Add help text for discount value
        if 'discount_value' in form.base_fields:
            form.base_fields['discount_value'].help_text = "Enter percentage (0-100) for percentage discounts, or fixed amount for fixed discounts"
        return form


@admin.register(SpecialOffer)
class SpecialOfferAdmin(admin.ModelAdmin):
    list_display = ['name', 'offer_type', 'cinema_hall', 'discount_percentage', 'min_tickets', 'valid_from', 'valid_until', 'is_active']
    list_filter = ['is_active', 'offer_type', 'cinema_hall']
    search_fields = ['name', 'description']
    list_editable = ['is_active']
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'updated_at']
    date_hierarchy = 'valid_from'
    filter_horizontal = ['applicable_shows']
    
    fieldsets = (
        ('Offer Information', {
            'fields': ('name', 'description', 'offer_type', 'cinema_hall')
        }),
        ('Discount Details', {
            'fields': ('discount_percentage', 'applicable_seat_types')
        }),
        ('Validity Period', {
            'fields': ('valid_from', 'valid_until', 'is_active')
        }),
        ('Conditions', {
            'fields': ('min_tickets', 'applicable_days', 'applicable_shows')
        }),
        ('Terms & Conditions', {
            'fields': ('terms_and_conditions',),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


# Customize admin site
admin.site.site_header = "Cinema Hall Booking Admin"
admin.site.site_title = "Cinema Admin Portal"
admin.site.index_title = "Welcome to Cinema Hall Booking Administration"
