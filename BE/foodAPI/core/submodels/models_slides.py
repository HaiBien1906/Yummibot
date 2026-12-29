from django.db import models

class Slide(models.Model):
    title = models.CharField(max_length=50, unique=True)
    image_slide = models.ImageField(upload_to="images/slide/", null=True, blank=True)
    order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

