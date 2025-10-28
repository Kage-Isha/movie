# Generated migration for removing pincode field from Area model

from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('cinema', '0004_simplify_area_kathmandu_only'),
    ]

    operations = [
        migrations.RemoveField(
            model_name='area',
            name='pincode',
        ),
    ]
