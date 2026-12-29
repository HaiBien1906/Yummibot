# consumers.py
import json
from channels.generic.websocket import AsyncWebsocketConsumer

class NotificationConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.username = self.scope['url_route']['kwargs']['username']
        self.room_group_name = f"notifications_{self.username}"

        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()
        print(f"✅ WebSocket connected for {self.username}")

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    async def send_notification(self, event):
        """
        event = {
          "type": "send_notification",
          "message": {
              "liker": "username_nguoi_like",
              "text": "vừa thích bài viết của bạn!",
              "type": "like"
          }
        }
        """
        await self.send(text_data=json.dumps(event["message"]))

# 🔹 Comment realtime
class CommentConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.post_id = self.scope['url_route']['kwargs']['post_id']
        self.room_group_name = f"comments_{self.post_id}"

        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()
        print(f"💬 Connected to comment room for post {self.post_id}")

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    # Không cần receive từ frontend nữa, backend sẽ broadcast từ API
    async def broadcast_comment(self, event):
        await self.send(text_data=json.dumps(event["comment"]))