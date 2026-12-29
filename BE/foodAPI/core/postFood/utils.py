# utils.py
from core.submodels.models_notification import Notification
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer

def create_notification(sender, recipient, post, message, notif_type="like"):
    notification = Notification.objects.create(
        sender=sender,
        recipient=recipient,
        post=post,
        message=message
    )
    
    # ✅ Lấy avatar của sender - THÊM VÀO ĐÂY
    sender_avatar = None
    if hasattr(sender, 'user_w_profile') and sender.user_w_profile.avatar:
        sender_avatar = sender.user_w_profile.avatar.url
    
    # ✅ Gửi realtime qua WebSocket - THÊM sender_avatar
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        f"notifications_{recipient.username}",
        {
            "type": "send_notification",
            "message": {
                "id": notification.id,
                "type": notif_type,
                "sender": sender.username,
                "sender_avatar": sender_avatar,  # ✅ THÊM DÒNG NÀY
                "message": message,
                "post_title": post.title if post else "",
            },
        },
    )
    return notification