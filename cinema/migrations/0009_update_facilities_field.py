# Generated migration to update facilities field

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('cinema', '0008_restore_area_remove_address'),
    ]

    operations = [
        # Change facilities from TextField to CharField with choices
        migrations.AlterField(
            model_name='cinemahall',
            name='facilities',
            field=models.CharField(
                blank=True,
                choices=[('FOOD_COURT', 'Food Court'), ('FOOD_COURT_PARKING', 'Food Court with Parking')],
                max_length=50,
                null=True
            ),
        ),
        # Add extra_facilities field
        migrations.AddField(
            model_name='cinemahall',
            name='extra_facilities',
            field=models.TextField(
                blank=True,
                help_text='Additional facilities (comma-separated)',
                null=True
            ),
        ),
    ]
