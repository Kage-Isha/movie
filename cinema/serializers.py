from rest_framework import serializers
from .models import Area, CinemaHall, Screen, Seat, Movie, Show, Booking, SeatPrice, Discount, SpecialOffer


class AreaSerializer(serializers.ModelSerializer):
    cinema_halls_count = serializers.SerializerMethodField(read_only=True)
    city = serializers.ReadOnlyField()
    state = serializers.ReadOnlyField()
    country = serializers.ReadOnlyField()
    pincode = serializers.ReadOnlyField()
    
    class Meta:
        model = Area
        fields = ['id', 'name', 'city', 'state', 'country', 'pincode', 'description', 
                  'is_active', 'cinema_halls_count', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at', 'city', 'state', 'country', 'pincode', 'cinema_halls_count']
    
    def get_cinema_halls_count(self, obj):
        return obj.cinema_halls.count()


class CinemaHallSerializer(serializers.ModelSerializer):
    area_name = serializers.CharField(source='area.name', read_only=True)
    area_city = serializers.CharField(source='area.city', read_only=True)
    screens_count = serializers.SerializerMethodField()
    all_facilities = serializers.CharField(source='get_all_facilities', read_only=True)
    
    class Meta:
        model = CinemaHall
        fields = ['id', 'name', 'area', 'area_name', 'area_city', 
                  'phone', 'email', 'total_halls', 'facilities', 'extra_facilities', 'all_facilities',
                  'base_seat_price', 'vip_seat_price',
                  'is_active', 'screens_count', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at', 'all_facilities']
    
    def get_screens_count(self, obj):
        return obj.screens.count()


class SeatSerializer(serializers.ModelSerializer):
    class Meta:
        model = Seat
        fields = ['id', 'screen', 'row', 'seat_number', 'seat_type', 
                  'is_available', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']


class ScreenSerializer(serializers.ModelSerializer):
    cinema_hall_name = serializers.CharField(source='cinema_hall.name', read_only=True)
    seats_count = serializers.SerializerMethodField()
    seat_type_summary = serializers.SerializerMethodField()
    
    class Meta:
        model = Screen
        fields = ['id', 'cinema_hall', 'cinema_hall_name', 'screen_number', 
                  'name', 'screen_type', 'total_seats', 'rows', 'columns',
                  'vip_rows', 'column_separation',
                  'is_active', 'seats_count', 'seat_type_summary', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']
    
    def get_seats_count(self, obj):
        return obj.seats.count()
    
    def get_seat_type_summary(self, obj):
        """Get count of each seat type in this screen"""
        from django.db.models import Count
        summary = obj.seats.values('seat_type').annotate(count=Count('seat_type'))
        return {item['seat_type']: item['count'] for item in summary}


class MovieSerializer(serializers.ModelSerializer):
    class Meta:
        model = Movie
        fields = ['id', 'title', 'description', 'genre', 'language', 'duration',
                  'release_date', 'director', 'cast', 'rating', 'poster',
                  'is_active', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']


class SeatPriceSerializer(serializers.ModelSerializer):
    class Meta:
        model = SeatPrice
        fields = ['id', 'show', 'seat_type', 'price', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']


class ShowSerializer(serializers.ModelSerializer):
    movie_title = serializers.CharField(source='movie.title', read_only=True)
    screen_name = serializers.CharField(source='screen.name', read_only=True)
    cinema_hall_name = serializers.CharField(source='screen.cinema_hall.name', read_only=True)
    seat_prices = SeatPriceSerializer(many=True, read_only=True)
    
    class Meta:
        model = Show
        fields = ['id', 'movie', 'movie_title', 'screen', 'screen_name', 
                  'cinema_hall_name', 'show_date', 'show_time', 'base_price',
                  'available_seats', 'is_active', 'seat_prices', 
                  'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']


class BookingSerializer(serializers.ModelSerializer):
    show_details = ShowSerializer(source='show', read_only=True)
    seats_details = SeatSerializer(source='seats', many=True, read_only=True)
    
    class Meta:
        model = Booking
        fields = ['id', 'booking_id', 'show', 'show_details', 'user',
                  'customer_name', 'customer_email', 'customer_phone',
                  'seats', 'seats_details', 'total_amount', 'booking_status',
                  'payment_method', 'booking_date', 'updated_at']
        read_only_fields = ['booking_id', 'booking_date', 'updated_at']
    
    def validate(self, data):
        # Check if seats are available
        show = data.get('show')
        seats = data.get('seats', [])
        
        if show and seats:
            for seat in seats:
                if not seat.is_available:
                    raise serializers.ValidationError(
                        f"Seat {seat.row}{seat.seat_number} is not available"
                    )
                if seat.screen != show.screen:
                    raise serializers.ValidationError(
                        f"Seat {seat.row}{seat.seat_number} does not belong to the show's screen"
                    )
        
        return data


class AreaDetailSerializer(AreaSerializer):
    cinema_halls = CinemaHallSerializer(many=True, read_only=True)
    
    class Meta(AreaSerializer.Meta):
        fields = AreaSerializer.Meta.fields + ['cinema_halls']


class CinemaHallDetailSerializer(CinemaHallSerializer):
    screens = ScreenSerializer(many=True, read_only=True)
    area_details = AreaSerializer(source='area', read_only=True)
    
    class Meta(CinemaHallSerializer.Meta):
        fields = CinemaHallSerializer.Meta.fields + ['screens', 'area_details']


class ScreenDetailSerializer(ScreenSerializer):
    seats = SeatSerializer(many=True, read_only=True)
    cinema_hall_details = CinemaHallSerializer(source='cinema_hall', read_only=True)
    
    class Meta(ScreenSerializer.Meta):
        fields = ScreenSerializer.Meta.fields + ['seats', 'cinema_hall_details']


class DiscountSerializer(serializers.ModelSerializer):
    cinema_hall_name = serializers.CharField(source='cinema_hall.name', read_only=True)
    show_details = serializers.CharField(source='show.__str__', read_only=True)
    is_currently_valid = serializers.SerializerMethodField()
    
    class Meta:
        model = Discount
        fields = ['id', 'name', 'description', 'discount_type', 'discount_value',
                  'applicable_to', 'cinema_hall', 'cinema_hall_name', 'show', 'show_details',
                  'valid_from', 'valid_until', 'max_usage', 'current_usage',
                  'is_active', 'is_currently_valid', 'created_at', 'updated_at']
        read_only_fields = ['current_usage', 'created_at', 'updated_at']
    
    def get_is_currently_valid(self, obj):
        return obj.is_valid()
    
    def validate(self, data):
        # Validate discount value based on type
        if data.get('discount_type') == 'PERCENTAGE':
            if data.get('discount_value', 0) > 100:
                raise serializers.ValidationError("Percentage discount cannot exceed 100%")
        
        # Validate applicable_to relationships
        applicable_to = data.get('applicable_to')
        if applicable_to == 'CINEMA_HALL' and not data.get('cinema_hall'):
            raise serializers.ValidationError("Cinema hall must be specified for cinema hall discounts")
        if applicable_to == 'SPECIFIC_SHOW' and not data.get('show'):
            raise serializers.ValidationError("Show must be specified for show-specific discounts")
        
        return data


class SpecialOfferSerializer(serializers.ModelSerializer):
    cinema_hall_name = serializers.CharField(source='cinema_hall.name', read_only=True)
    is_currently_valid = serializers.SerializerMethodField()
    is_applicable_today = serializers.SerializerMethodField()
    
    class Meta:
        model = SpecialOffer
        fields = ['id', 'name', 'description', 'offer_type', 'cinema_hall', 'cinema_hall_name',
                  'discount_percentage', 'applicable_seat_types', 'valid_from', 'valid_until', 'is_lifetime',
                  'min_tickets', 'applicable_days', 'applicable_shows', 'terms_and_conditions',
                  'is_active', 'is_currently_valid', 'is_applicable_today', 'created_at', 'updated_at']
        read_only_fields = ['created_at', 'updated_at']
    
    def get_is_currently_valid(self, obj):
        return obj.is_valid()
    
    def get_is_applicable_today(self, obj):
        return obj.is_applicable_today()
