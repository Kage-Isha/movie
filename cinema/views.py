from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Area, CinemaHall, Screen, Seat, Movie, Show, Booking, SeatPrice, Discount, SpecialOffer
from .serializers import (
    AreaSerializer, AreaDetailSerializer,
    CinemaHallSerializer, CinemaHallDetailSerializer,
    ScreenSerializer, ScreenDetailSerializer,
    SeatSerializer, MovieSerializer, ShowSerializer,
    BookingSerializer, SeatPriceSerializer,
    DiscountSerializer, SpecialOfferSerializer
)


class AreaViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing Areas.
    Cinema hall admins can create, read, update, and delete areas.
    All areas are in Kathmandu District, Nepal.
    """
    queryset = Area.objects.all()
    serializer_class = AreaSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'created_at']
    ordering = ['name']
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return AreaDetailSerializer
        return AreaSerializer
    
    @action(detail=True, methods=['get'])
    def cinema_halls(self, request, pk=None):
        """Get all cinema halls in this area"""
        area = self.get_object()
        cinema_halls = area.cinema_halls.all()
        serializer = CinemaHallSerializer(cinema_halls, many=True)
        return Response(serializer.data)


class CinemaHallViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing Cinema Halls.
    """
    queryset = CinemaHall.objects.all()
    serializer_class = CinemaHallSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['area', 'is_active']
    search_fields = ['name', 'area__name', 'area__city']
    ordering_fields = ['name', 'created_at']
    ordering = ['name']
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return CinemaHallDetailSerializer
        return CinemaHallSerializer
    
    @action(detail=True, methods=['get'])
    def screens(self, request, pk=None):
        """Get all screens in this cinema hall"""
        cinema_hall = self.get_object()
        screens = cinema_hall.screens.all()
        serializer = ScreenSerializer(screens, many=True)
        return Response(serializer.data)


class ScreenViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing Screens.
    """
    queryset = Screen.objects.all()
    serializer_class = ScreenSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['cinema_hall', 'screen_type', 'is_active']
    search_fields = ['name', 'cinema_hall__name']
    ordering_fields = ['screen_number', 'created_at']
    ordering = ['cinema_hall', 'screen_number']
    
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ScreenDetailSerializer
        return ScreenSerializer
    
    @action(detail=True, methods=['get'])
    def seats(self, request, pk=None):
        """Get all seats in this screen"""
        screen = self.get_object()
        seats = screen.seats.all()
        serializer = SeatSerializer(seats, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def generate_seats(self, request, pk=None):
        """
        Generate seats for this screen based on rows, columns, and seat type distribution.
        Automatically assigns seat types based on the row configuration.
        """
        screen = self.get_object()
        
        # Delete existing seats
        screen.seats.all().delete()
        
        # Generate new seats with proper seat type distribution
        seats_created = 0
        seat_distribution = {
            'REGULAR': 0,
            'PREMIUM': 0,
            'VIP': 0,
            'RECLINER': 0
        }
        
        for row_num in range(1, screen.rows + 1):
            row_letter = chr(64 + row_num)  # A, B, C, etc.
            
            # Determine seat type for this row based on screen configuration
            seat_type = screen.get_seat_type_for_row(row_letter)
            
            for seat_num in range(1, screen.columns + 1):
                Seat.objects.create(
                    screen=screen,
                    row=row_letter,
                    seat_number=seat_num,
                    seat_type=seat_type
                )
                seats_created += 1
                seat_distribution[seat_type] += 1
        
        return Response({
            'message': f'Successfully generated {seats_created} seats',
            'total_seats': seats_created,
            'seat_distribution': seat_distribution,
            'layout': {
                'rows': screen.rows,
                'columns': screen.columns,
                'premium_rows': screen.premium_rows or 'None',
                'vip_rows': screen.vip_rows or 'None',
                'recliner_rows': screen.recliner_rows or 'None'
            }
        })


class SeatViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing Seats.
    """
    queryset = Seat.objects.all()
    serializer_class = SeatSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['screen', 'seat_type', 'is_available']
    search_fields = ['row', 'screen__name']
    ordering_fields = ['row', 'seat_number']
    ordering = ['screen', 'row', 'seat_number']


class MovieViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing Movies.
    """
    queryset = Movie.objects.all()
    serializer_class = MovieSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['genre', 'language', 'is_active']
    search_fields = ['title', 'director', 'cast']
    ordering_fields = ['title', 'release_date', 'rating']
    ordering = ['-release_date', 'title']
    
    @action(detail=True, methods=['get'])
    def shows(self, request, pk=None):
        """Get all shows for this movie"""
        movie = self.get_object()
        shows = movie.shows.filter(is_active=True)
        serializer = ShowSerializer(shows, many=True)
        return Response(serializer.data)


class ShowViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing Shows.
    """
    queryset = Show.objects.all()
    serializer_class = ShowSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['movie', 'screen', 'show_date', 'is_active']
    search_fields = ['movie__title', 'screen__name']
    ordering_fields = ['show_date', 'show_time']
    ordering = ['show_date', 'show_time']
    
    @action(detail=True, methods=['get'])
    def available_seats(self, request, pk=None):
        """Get available seats for this show"""
        show = self.get_object()
        available_seats = show.screen.seats.filter(is_available=True)
        serializer = SeatSerializer(available_seats, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def bookings(self, request, pk=None):
        """Get all bookings for this show"""
        show = self.get_object()
        bookings = show.bookings.all()
        serializer = BookingSerializer(bookings, many=True)
        return Response(serializer.data)


class BookingViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing Bookings.
    """
    queryset = Booking.objects.all()
    serializer_class = BookingSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['booking_status', 'show', 'user']
    search_fields = ['booking_id', 'customer_name', 'customer_email', 'customer_phone']
    ordering_fields = ['booking_date', 'total_amount']
    ordering = ['-booking_date']
    
    @action(detail=True, methods=['post'])
    def confirm(self, request, pk=None):
        """Confirm a booking"""
        booking = self.get_object()
        if booking.booking_status == 'PENDING':
            booking.booking_status = 'CONFIRMED'
            booking.save()
            return Response({'message': 'Booking confirmed successfully'})
        return Response(
            {'error': 'Booking cannot be confirmed'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        """Cancel a booking"""
        booking = self.get_object()
        if booking.booking_status != 'CANCELLED':
            booking.booking_status = 'CANCELLED'
            booking.save()
            # Make seats available again
            for seat in booking.seats.all():
                seat.is_available = True
                seat.save()
            return Response({'message': 'Booking cancelled successfully'})
        return Response(
            {'error': 'Booking is already cancelled'},
            status=status.HTTP_400_BAD_REQUEST
        )


class SeatPriceViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing Seat Prices.
    """
    queryset = SeatPrice.objects.all()
    serializer_class = SeatPriceSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['show', 'seat_type']
    ordering_fields = ['price']
    ordering = ['show', 'seat_type']


class DiscountViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing Discounts.
    """
    queryset = Discount.objects.all()
    serializer_class = DiscountSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['discount_type', 'applicable_to', 'cinema_hall', 'is_active']
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'discount_value', 'created_at']
    ordering = ['-created_at']
    
    @action(detail=False, methods=['get'])
    def active(self, request):
        """Get all currently active and valid discounts"""
        active_discounts = [d for d in self.queryset if d.is_valid()]
        serializer = self.get_serializer(active_discounts, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def apply(self, request, pk=None):
        """Apply discount to a price"""
        discount = self.get_object()
        original_price = request.data.get('price', 0)
        
        if not discount.is_valid():
            return Response(
                {'error': 'Discount is not currently valid'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        discounted_price = discount.calculate_discounted_price(float(original_price))
        discount.current_usage += 1
        discount.save()
        
        return Response({
            'original_price': original_price,
            'discounted_price': discounted_price,
            'discount_amount': float(original_price) - discounted_price
        })


class SpecialOfferViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing Special Offers.
    """
    queryset = SpecialOffer.objects.all()
    serializer_class = SpecialOfferSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['offer_type', 'cinema_hall', 'is_active']
    search_fields = ['name', 'description']
    ordering_fields = ['name', 'discount_percentage', 'created_at']
    ordering = ['-created_at']
    
    @action(detail=False, methods=['get'])
    def active(self, request):
        """Get all currently active and valid special offers"""
        active_offers = [o for o in self.queryset if o.is_valid()]
        serializer = self.get_serializer(active_offers, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def today(self, request):
        """Get all offers applicable today"""
        today_offers = [o for o in self.queryset if o.is_valid() and o.is_applicable_today()]
        serializer = self.get_serializer(today_offers, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def applicable_shows(self, request, pk=None):
        """Get all shows where this offer is applicable"""
        offer = self.get_object()
        shows = offer.applicable_shows.all()
        from .serializers import ShowSerializer
        serializer = ShowSerializer(shows, many=True)
        return Response(serializer.data)
