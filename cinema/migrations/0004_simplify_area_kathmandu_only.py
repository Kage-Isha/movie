# Generated migration for simplifying Area model to Kathmandu only

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('cinema', '0003_screen_premium_rows_screen_recliner_rows_and_more'),
    ]

    operations = [
        migrations.RemoveField(
            model_name='area',
            name='city',
        ),
        migrations.RemoveField(
            model_name='area',
            name='state',
        ),
        migrations.AlterField(
            model_name='area',
            name='name',
            field=models.CharField(help_text='Area name (e.g., Thamel, Durbar Marg)', max_length=200, unique=True),
        ),
        migrations.AlterModelOptions(
            name='area',
            options={'ordering': ['name'], 'verbose_name_plural': 'Areas'},
        ),
    ]
