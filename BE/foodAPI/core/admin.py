from django.contrib import admin
from core.models import *
from core.submodels.models_postfood import *
from core.submodels.models_notification import Notification

# Register your models here.

admin.site.register(Profile)
admin.site.register(Post)
admin.site.register(Tag)
admin.site.register(PostImage)
admin.site.register(Comment)
admin.site.register(Like)
admin.site.register(Notification)
admin.site.register(Slide)