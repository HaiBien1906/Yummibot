from django.db import models
from django.contrib.auth.models import User
from django.contrib.auth.models import AbstractUser
from django.utils import dateformat
from core.submodels.models_postfood import *
from core.submodels.models_slides import *

# Create your models here.

class Profile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='user_w_profile', primary_key=True)
    address = models.CharField(max_length=255, null=True, blank=True)
    phone_number = models.CharField(max_length=20, null=True, blank=True)
    birthday = models.DateField(null=True, blank=True)
    avatar = models.ImageField(upload_to='images/avatars/', null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, blank=True, null=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        # Format birthday to DD-MM-YYYY if it's not None
        formatted_birthday = dateformat.format(self.birthday, 'd/m/Y') if self.birthday else "N/A"
        return f"Profile of {self.user.username}, Birthday: {formatted_birthday}"