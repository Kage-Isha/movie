# Generated migration to add column_separation field to Screen model

from django.db import migrations, models
import django.core.validators


class Migration(migrations.Migration):

    dependencies = [
        ('cinema', '0011_alter_cinemahall_total_halls_alter_screen_vip_rows_and_more'),
    ]

    operations = [
        migrations.AddField(
            model_name='screen',
            name='column_separation',
            field=models.IntegerField(
                blank=True,
                help_text='Section size for dividing seats (e.g., 7 creates sections of 7 seats)',
                null=True,
                validators=[django.core.validators.MinValueValidator(1)]
            ),
        ),
    ]
