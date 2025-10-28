# Generated migration to simplify seat types and pricing

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('cinema', '0006_remove_area_from_cinemahall'),
    ]

    operations = [
        # Remove premium and recliner pricing from CinemaHall
        migrations.RemoveField(
            model_name='cinemahall',
            name='premium_seat_price',
        ),
        migrations.RemoveField(
            model_name='cinemahall',
            name='recliner_seat_price',
        ),
        
        # Remove premium and recliner rows from Screen
        migrations.RemoveField(
            model_name='screen',
            name='premium_rows',
        ),
        migrations.RemoveField(
            model_name='screen',
            name='recliner_rows',
        ),
        
        # Update seat_type choices to only REGULAR and VIP
        migrations.AlterField(
            model_name='seat',
            name='seat_type',
            field=models.CharField(
                choices=[('REGULAR', 'Regular'), ('VIP', 'VIP')],
                default='REGULAR',
                max_length=10
            ),
        ),
    ]
