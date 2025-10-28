# Generated migration to rename total_screens to total_halls

from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('cinema', '0009_update_facilities_field'),
    ]

    operations = [
        migrations.RenameField(
            model_name='cinemahall',
            old_name='total_screens',
            new_name='total_halls',
        ),
    ]
