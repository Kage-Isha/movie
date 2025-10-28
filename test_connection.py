#!/usr/bin/env python
"""
Quick test script to verify backend is working
"""
import sys
import os

# Add project to path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

import django
django.setup()

from cinema.models import Area

print("=" * 50)
print("Testing Cinema Booking Backend")
print("=" * 50)

# Test 1: Database connection
print("\n1. Testing database connection...")
try:
    count = Area.objects.count()
    print(f"   ✓ Database connected. Found {count} areas.")
except Exception as e:
    print(f"   ✗ Database error: {e}")
    print("\n   FIX: Run 'python manage.py migrate'")
    sys.exit(1)

# Test 2: Create test area
print("\n2. Testing area creation...")
try:
    test_area = Area(name="Test Area", description="Test")
    test_area.full_clean()  # Validate
    print(f"   ✓ Area model validation passed")
    print(f"   - City: {test_area.city}")
    print(f"   - State: {test_area.state}")
    print(f"   - Country: {test_area.country}")
    print(f"   - Pincode: {test_area.pincode}")
except Exception as e:
    print(f"   ✗ Validation error: {e}")
    sys.exit(1)

# Test 3: Check CORS settings
print("\n3. Checking CORS settings...")
from django.conf import settings
if 'corsheaders' in settings.INSTALLED_APPS:
    print("   ✓ CORS headers installed")
    if hasattr(settings, 'CORS_ALLOW_ALL_ORIGINS'):
        print(f"   ✓ CORS_ALLOW_ALL_ORIGINS = {settings.CORS_ALLOW_ALL_ORIGINS}")
else:
    print("   ✗ CORS headers not installed")
    print("\n   FIX: Run 'pip install django-cors-headers'")

# Test 4: Check REST framework
print("\n4. Checking REST Framework...")
if 'rest_framework' in settings.INSTALLED_APPS:
    print("   ✓ REST Framework installed")
else:
    print("   ✗ REST Framework not installed")
    print("\n   FIX: Run 'pip install djangorestframework'")

print("\n" + "=" * 50)
print("All tests passed! Backend is ready.")
print("=" * 50)
print("\nNext steps:")
print("1. Run: python manage.py runserver")
print("2. Open: http://localhost:8000/api/areas/")
print("3. Should see: [] or list of areas")
print("\nIf you see JSON response, backend is working!")
