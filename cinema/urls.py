from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    AreaViewSet, CinemaHallViewSet, ScreenViewSet,
    SeatViewSet, MovieViewSet, ShowViewSet,
    BookingViewSet, SeatPriceViewSet,
    DiscountViewSet, SpecialOfferViewSet
)

router = DefaultRouter()
router.register(r'areas', AreaViewSet, basename='area')
router.register(r'cinema-halls', CinemaHallViewSet, basename='cinemahall')
router.register(r'screens', ScreenViewSet, basename='screen')
router.register(r'seats', SeatViewSet, basename='seat')
router.register(r'movies', MovieViewSet, basename='movie')
router.register(r'shows', ShowViewSet, basename='show')
router.register(r'bookings', BookingViewSet, basename='booking')
router.register(r'seat-prices', SeatPriceViewSet, basename='seatprice')
router.register(r'discounts', DiscountViewSet, basename='discount')
router.register(r'special-offers', SpecialOfferViewSet, basename='specialoffer')

urlpatterns = [
    path('', include(router.urls)),
]
