# Generated migration to restore area field and remove address field

from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ('cinema', '0007_simplify_seat_types_and_pricing'),
    ]

    operations = [
        # Remove unique constraint on name
        migrations.AlterField(
            model_name='cinemahall',
            name='name',
            field=models.CharField(max_length=200),
        ),
        
        # Add area field back
        migrations.AddField(
            model_name='cinemahall',
            name='area',
            field=models.ForeignKey(
                default=1,  # You may need to adjust this default value
                on_delete=django.db.models.deletion.CASCADE,
                related_name='cinema_halls',
                to='cinema.area'
            ),
            preserve_default=False,
        ),
        
        # Remove address field
        migrations.RemoveField(
            model_name='cinemahall',
            name='address',
        ),
        
        # Add unique_together constraint
        migrations.AlterUniqueTogether(
            name='cinemahall',
            unique_together={('name', 'area')},
        ),
    ]
