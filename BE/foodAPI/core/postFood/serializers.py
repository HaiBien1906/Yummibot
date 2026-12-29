from rest_framework import serializers
from core.models import *
from core.submodels import *
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer

from rest_framework import serializers
from core.models import *
from core.submodels.models_notification import Notification
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
import json

def create_notification(sender, recipient, post, message, notif_type):
    """Tạo và gửi thông báo realtime."""
    if sender == recipient:
        return None

    notif = Notification.objects.create(
        sender=sender,
        recipient=recipient,
        post=post,
        message=message,
    )

    # Gửi realtime tới WebSocket group
    channel_layer = get_channel_layer()
    async_to_sync(channel_layer.group_send)(
        f"notifications_{recipient.username}",
        {
            "type": "send_notification",
            "message": {
                "id": notif.id,
                "type": notif_type,
                "sender": sender.username,
                "post_title": post.title if post else "",
                "message": message,
                "created_at": notif.created_at.strftime("%Y-%m-%d %H:%M:%S"),
            },
        },
    )
    return notif

class ProfileSerializer(serializers.ModelSerializer):
    avatar = serializers.ImageField(use_url=False)

    class Meta:
        model = Profile
        fields = ['avatar']

class UserSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer(source="user_w_profile")

    class Meta:
        model = User
        fields = ["id", "username", "profile"]

class PostImageSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(required=False)
    image = serializers.ImageField(use_url=False)

    class Meta:
        model = PostImage
        fields = ["id", "image"]

class CommentSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(required=False)

    class Meta:
        model = Comment
        fields = "__all__"

    def add(self, request):
        try:
            return Comment.objects.create(**self.validated_data)
        except Exception as error:
            print("CommentSerializer_add_error:", error)
            return None

class TagSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(required=False)
    name = serializers.CharField(required=False)

    class Meta:
        model = Tag
        fields = ["id", "name", "image_cate"]

    def create(self, validated_data):
        name = validated_data.get('name')
        if Tag.objects.filter(name=name).exists():
            raise serializers.ValidationError({"name": "Tag name already exists."})
        tag = Tag.objects.create(**validated_data)
        return tag


    def update(self, instance, validated_data):
        new_name = validated_data.get("name", instance.name)

        # Kiểm tra trùng tên, bỏ qua chính mình
        if Tag.objects.exclude(pk=instance.pk).filter(name=new_name).exists():
            raise serializers.ValidationError({"name": "Tag name already exists."})

        instance.name = new_name
        instance.image_cate = validated_data.get(
            "image_cate", instance.image_cate
        )
        instance.save()
        return instance

    def delete(self, request):
        try:
            tag = Tag.objects.get(pk=self.validated_data['id'])
            tag.delete()
            return True
        except Exception as error:
            print("TagSerializer_delete_error:", error)
            return None


def create_like_notification(liker, post):
    channel_layer = get_channel_layer()
    message = {
        "type": "send_notification",
        "message": {
            "type": "like",
            "text": f"{liker.username} vừa thích bài viết của bạn!",
            "post_id": post.id,
        }
    }
    async_to_sync(channel_layer.group_send)(
        f"notifications_{post.author.username}",
        message
    )

class PostSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    images = serializers.ListField(
        child=serializers.ImageField(max_length=1000000, allow_empty_file=False, use_url=False),
        write_only=True,
        required=False
    )
    images_data = PostImageSerializer(source="images", many=True, read_only=True)
    active = serializers.BooleanField(default=True)
    likes_count = serializers.SerializerMethodField()
    is_liked = serializers.SerializerMethodField()
    tag = TagSerializer(read_only=True)

    # 🏷️ Tag nhận từ frontend (write)
    tag_id = serializers.IntegerField(write_only=True, required=False)
    comments = CommentSerializer(many=True, read_only=True)

    class Meta:
        model = Post
        fields = "__all__"

    def get_likes_count(self, obj):
        return obj.likes_set.count()

    def get_is_liked(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return obj.likes_set.filter(user=request.user).exists()
        return False

    def create(self, validated_data):
        request = self.context["request"]
        print("🟦 request.data:", request.data)
        print("🟩 validated_data:", validated_data)
        user = request.user

        # Lấy ảnh từ request, xóa khỏi validated_data
        images = request.FILES.getlist("images")
        validated_data.pop("images", None)

        # Lấy tag_id
        tag_id = request.data.get("tag")
        print("🟨 tag_id:", tag_id)
        tag = None
        if tag_id:
            try:
                tag = Tag.objects.get(id=tag_id)
            except Tag.DoesNotExist:
                raise serializers.ValidationError({"tag_id": "Tag không tồn tại."})

        # Tạo bài viết
        post = Post.objects.create(author=user, tag=tag, **validated_data)

        # Tạo các PostImage
        for image in images:
            PostImage.objects.create(post=post, image=image)

        return post

    def update(self, instance, validated_data):
        tags = validated_data.pop("tags", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if tags is not None:
            instance.tags.set(tags)
        return instance

    def delete(self, request):
        try:
            post = Post.objects.get(pk=self.validated_data['id'])
            post.delete()
            return True
        except Exception as error:
            print("PostSerializer_delete_error:", error)
            return None

class LikeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Like
        fields = ['id', 'post', 'user', 'created_at']

    def add(self, request):
        try:
            like, created = Like.objects.get_or_create(**self.validated_data)
            if created:
                post = like.post
                if post.author != like.user:
                    create_like_notification(liker=like.user, post=post)

                    # 🔥 Gửi realtime qua Channels
                    channel_layer = get_channel_layer()
                    async_to_sync(channel_layer.group_send)(
                        f'notifications_{post.author.username}',
                        {
                            'type': 'send_notification',
                            'message': {
                                'type': 'like',
                                'post_id': post.id,
                                'liker': like.user.username,
                                'message': f"{like.user.username} liked your post '{post.title}'"
                            }
                        }
                    )
            return like
        except Exception as error:
            print("LikeSerializer_add_error:", error)
            return None

class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ['address', 'phone_number', 'birthday', 'avatar']

class UserProfileSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer(source='user_w_profile', read_only=True)
    posts = PostSerializer(many=True, read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'profile', 'posts']