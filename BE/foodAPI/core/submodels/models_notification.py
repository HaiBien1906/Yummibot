from django.db import models
from django.contrib.auth.models import User
from core.submodels.models_postfood import Post

class Notification(models.Model):
    TYPE_CHOICES = (
        ("like", "Like"),
        ("comment", "Comment"),
    )

    recipient = models.ForeignKey(User, on_delete=models.CASCADE, related_name="notifications")
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name="sent_notifications")
    post = models.ForeignKey("Post", on_delete=models.CASCADE, null=True, blank=True)
    message = models.TextField()
    type = models.CharField(max_length=10, choices=TYPE_CHOICES, default="like")
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.sender.username} → {self.recipient.username}: {self.message}"