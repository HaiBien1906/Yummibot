from django.shortcuts import render, get_object_or_404
from django.conf import settings
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.db.models import Q, Count
from rest_framework import viewsets
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser

from core.models import *
from .serializers import *

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from core.submodels.models_notification import Notification
from .utils import create_notification
from datetime import date, timedelta

class TagsMVS(viewsets.ModelViewSet):
    serializer_class = TagSerializer

    def get_queryset(self):
        return Tag.objects.all()

    @action(methods=["GET"], detail=False, url_path="tags_get_all_api")
    def tags_get_all_api(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializers = self.serializer_class(queryset, many=True)
        return Response(serializers.data, status=status.HTTP_200_OK)

    @action(methods=["POST"], detail=False, url_path="tag_create_api", url_name="tag_create_api")
    def tag_create_api(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(methods=["PATCH"], detail=False, url_path="tag_update_api", url_name="tag_update_api")
    def tag_update_api(self, request, *args, **kwargs):
        try:
            tag_id = request.data.get("id")
            if not tag_id:
                return Response({"error": "Missing tag id"}, status=status.HTTP_400_BAD_REQUEST)

            tag = Tag.objects.filter(pk=tag_id).first()
            if not tag:
                return Response({"error": "Tag not found"}, status=status.HTTP_404_NOT_FOUND)

            serializer = self.get_serializer(tag, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(
                {"message": "Tag updated successfully!", "data": serializer.data},
                status=status.HTTP_200_OK
            )

        except serializers.ValidationError as e:
            return Response(e.detail, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            print("tag_update_api_error:", e)
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

    @action(methods=['DELETE'], detail=False, url_path='tag_delete_api', url_name='tag_delete_api')
    def tag_delete_api(self, request, *args, **kwargs):
        try:
            serializers = self.serializer_class(data=request.data)
            if serializers.is_valid():
                data = {}
                result = serializers.delete(request)
                if result:
                    data['message'] = 'Delete successfully!'
                    return Response(data=data, status=status.HTTP_200_OK)
            return Response(data=serializers.errors, status=status.HTTP_400_BAD_REQUEST)
        except Exception as error:
            print("PostCateMVS_delete_api_error: ", error)
        return Response({'error':'Bad request'}, status=status.HTTP_400_BAD_REQUEST)

    @action(methods=["GET"], detail=False, url_path="tag_get_by_id_api", url_name="tag_get_by_id_api")
    def tag_get_by_id_api(self, request, *args, **kwargs):
        try:
            tag_id = kwargs['id']
            if not tag_id:
                return Response({"error": "Missing tag id"}, status=status.HTTP_400_BAD_REQUEST)

            queryset = Tag.objects.filter(pk=tag_id).first()
            serializer = self.serializer_class(queryset, many=False)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as error:
            print("tag_get_by_id_api_error:", error)
        return Response({"error": str(error)}, status=status.HTTP_400_BAD_REQUEST)
        
class PostsMVS(viewsets.ModelViewSet):
    serializer_class = PostSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return Post.objects.all().order_by("-created_at")

    # Lấy tất cả posts
    @action(methods=["GET"], detail=False)
    def posts_get_all_api(self, request):
        queryset = self.get_queryset()
        serializer = self.serializer_class(queryset, many=True, context={"request": request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(methods=["GET"], detail=False, url_path="posts_get_all_with_user_api", url_name="posts_get_all_with_user_api")
    def posts_get_all_with_user_api(self, request):
        queryset = Post.objects.filter(active=True)
        serializer = self.serializer_class(queryset, many=True, context={"request": request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(methods=["GET"], detail=False, url_path="posts_get_all_with_post_new_api", url_name="posts_get_all_with_post_new_api")
    def posts_get_all_with_post_new_api(self, request):
        queryset = (
            Post.objects.filter(active=True)
            .order_by("-updated_at", "-created_at")   # 🔥 Sắp xếp mới → cũ
        )

        serializer = self.serializer_class(queryset, many=True, context={"request": request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(methods=["GET"], detail=False, url_path="posts_get_all_with_post_today_api", url_name="posts_get_all_with_post_today_api")
    def posts_get_all_with_post_today_api(self, request):
        try:
            today = date.today()  # Lấy ngày hôm nay

            queryset = (
                Post.objects.filter(active=True, created_at__date=today)
                .order_by("-created_at")   # Sắp xếp mới nhất trước
            )

            serializer = self.serializer_class(queryset, many=True, context={"request": request})
            return Response(serializer.data, status=status.HTTP_200_OK)

        except Exception as error:
            print("posts_get_today_api_error:", error)
            return Response({"error": "Internal Server Error"}, status=500)

    @action(methods=["GET"], detail=False, url_path="posts_get_all_this_week_api", url_name="posts_get_all_this_week_api")
    def posts_get_all_this_week_api(self, request):
        try:
            today = date.today()

            # Thứ 2 đầu tuần
            start_of_week = today - timedelta(days=today.weekday())

            queryset = (
                Post.objects.filter(
                    active=True,
                    created_at__date__range=[start_of_week, today]
                )
                .order_by("-created_at")
            )

            serializer = self.serializer_class(queryset, many=True, context={"request": request})
            return Response(serializer.data, status=status.HTTP_200_OK)

        except Exception as error:
            print("posts_get_this_week_api_error:", error)
            return Response({"error": "Internal Server Error"}, status=500)

    @action(methods=["GET"], detail=False, url_path="posts_get_all_this_month_api", url_name="posts_get_all_this_month_api")
    def posts_get_all_this_month_api(self, request):
        try:
            today = date.today()

            queryset = (
                Post.objects.filter(
                    active=True,
                    created_at__year=today.year,
                    created_at__month=today.month
                )
                .order_by("-created_at")
            )

            serializer = self.serializer_class(queryset, many=True, context={"request": request})
            return Response(serializer.data, status=status.HTTP_200_OK)

        except Exception as error:
            print("posts_get_this_month_api_error:", error)
            return Response({"error": "Internal Server Error"}, status=500)

    # Lấy top posts theo số like
    @action(methods=["GET"], detail=False)
    def top_liked_posts(self, request):
        queryset = sorted(self.get_queryset(), key=lambda p: p.likes_set.count(), reverse=True)[:10]
        serializer = self.serializer_class(queryset, many=True, context={"request": request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    # Upload images cho post
    @action(methods=["POST"], detail=True)
    def upload_images(self, request, pk=None):
        post = self.get_object()
        images = request.FILES.getlist("images")
        for image in images:
            post.images.create(image=image)
        serializer = self.serializer_class(post, context={"request": request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    # Tạo post mới
    @action(methods=["POST"], detail=False)
    def create_post(self, request):
        serializer = self.serializer_class(data=request.data, context={"request": request})
        if serializer.is_valid():
            serializer.save(author=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # Lấy tất cả posts theo tag_id
    @action(methods=["GET"], detail=False)
    def get_all_post_by_tag_id_api(self, request, tag_id=None):
        queryset = self.get_queryset().filter(tags__id=tag_id)
        serializer = self.serializer_class(queryset, many=True, context={"request": request})
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(methods=['PATCH'], detail=False, url_path='update_active_api', url_name='update_active_api')
    def update_active_api(self, request, *args, **kwargs):
        try:
            post_id = request.data.get("id")
            active = request.data.get("active")

            if post_id is None or active is None:
                return Response({"error": "Missing id or active field"}, status=status.HTTP_400_BAD_REQUEST)

            post = Post.objects.filter(pk=post_id).first()
            if not post:
                return Response({"error": "Post not found"}, status=status.HTTP_404_NOT_FOUND)

            post.active = bool(active)
            post.save(update_fields=["active"])
            return Response({
                "message": "Post active status updated successfully!",
                "id": post.id,
                "active": post.active
            }, status=status.HTTP_200_OK)

        except Exception as e:
            print("update_active_api_error:", e)
            return Response({"error": str(e)}, status=status.HTTP_400_BAD_REQUEST)

# Comment API
# class CommentAPIView(viewsets.ViewSet):
#     permission_classes = [IsAuthenticated]

#     def create(self, request):
#         serializer = CommentSerializer(data=request.data)
#         if serializer.is_valid():
#             serializer.save(author=request.user)
#             return Response(serializer.data, status=status.HTTP_201_CREATED)
#         return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# def create_like_notification(liker, post):
#     channel_layer = get_channel_layer()
#     message = {
#         "type": "send_notification",
#         "message": {
#             "type": "like",
#             "text": f"❤️ {liker.username} vừa thích bài viết của bạn!",
#             "post_id": post.id,
#         },
#     }
#     async_to_sync(channel_layer.group_send)(f"notifications_{post.author.username}", message)


class LikeAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        post_id = request.data.get("post_id")
        post = get_object_or_404(Post, id=post_id)
        like, created = Like.objects.get_or_create(post=post, user=request.user)
        if not created:
            like.delete()
            return Response({"action": "unliked"})
        if post.author != request.user:
            create_notification(request.user, post.author, post,
                f"{request.user.username} đã thích bài viết của bạn!",
                notif_type="like")
        return Response({"action": "liked"})

# 🔹 Gửi comment
class CommentAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        post_id = request.data.get("post_id")
        content = request.data.get("content", "").strip()
        if not content:
            return Response({"error": "Comment cannot be empty"}, status=400)

        post = get_object_or_404(Post, id=post_id)
        comment = Comment.objects.create(post=post, author=request.user, content=content)

        # ✅ Lấy avatar THỰC cho broadcast comment
        avatar_url = None
        if hasattr(request.user, 'user_w_profile') and request.user.user_w_profile.avatar:
            avatar_url = request.build_absolute_uri(request.user.user_w_profile.avatar.url)
        else:
            # Fallback nếu không có avatar
            avatar_url = f"https://api.dicebear.com/7.x/avataaars/svg?seed={request.user.username}"

        # Dữ liệu trả về frontend - VỚI AVATAR THỰC
        comment_data = {
            "id": comment.id,
            "username": request.user.username,
            "avatar": avatar_url,  # ✅ Avatar thực
            "content": comment.content,
            "time": "Just now"
        }

        channel_layer = get_channel_layer()

        # 🔹 Broadcast comment realtime
        async_to_sync(channel_layer.group_send)(
            f"comments_{post.id}",
            {"type": "broadcast_comment", "comment": comment_data}
        )

        # 🔹 Tạo notification nếu comment người khác
        if post.author != request.user:
            notif = Notification.objects.create(
                recipient=post.author,
                sender=request.user,
                post=post,
                message="vừa bình luận bài viết của bạn!",
                type="comment"
            )

            # ✅ Lấy avatar THỰC cho notification
            sender_avatar = None
            if hasattr(request.user, 'user_w_profile') and request.user.user_w_profile.avatar:
                sender_avatar = request.build_absolute_uri(request.user.user_w_profile.avatar.url)

            async_to_sync(channel_layer.group_send)(
                f"notifications_{post.author.username}",
                {
                    "type": "send_notification",
                    "message": {
                        "id": notif.id,
                        "sender": request.user.username,
                        "sender_avatar": sender_avatar,  # ✅ Avatar thực
                        "message": notif.message,
                        "post_title": post.title,
                        "type": notif.type,
                        "is_read": notif.is_read,
                        "time": "Just now"
                    }
                }
            )

        return Response(comment_data)

# 🔹 Lấy comment hiện có
class PostCommentsAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, post_id):
        post = get_object_or_404(Post, id=post_id)
        comments = Comment.objects.filter(post=post).order_by('id')
        data = []

        for c in comments:
            # ✅ Lấy avatar THỰC từ Profile
            avatar_url = None
            if hasattr(c.author, 'user_w_profile') and c.author.user_w_profile.avatar:
                avatar_url = request.build_absolute_uri(c.author.user_w_profile.avatar.url)
            else:
                # ✅ Fallback nếu không có avatar
                avatar_url = f"https://api.dicebear.com/7.x/avataaars/svg?seed={c.author.username}"
            
            data.append({
                "id": c.id,
                "username": c.author.username,
                "avatar": avatar_url,  # ✅ Avatar thực hoặc fallback
                "content": c.content,
                "time": "Just now",
            })

        return Response(data)

class CreatePostAPI(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = PostSerializer(data=request.data, context={"request": request})
        if serializer.is_valid():
            post = serializer.save()
            return Response(PostSerializer(post, context={"request": request}).data, status=status.HTTP_201_CREATED)
        print(serializer.errors)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# 🔹 Lấy notification user (có avatar sender)
class NotificationListAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        notifications = Notification.objects.filter(recipient=request.user).order_by("-created_at")
        data = []

        for n in notifications:
            # Lấy avatar nếu sender có profile và avatar
            sender_avatar = None
            if hasattr(n.sender, 'user_w_profile') and n.sender.user_w_profile.avatar:
                sender_avatar = request.build_absolute_uri(n.sender.user_w_profile.avatar.url)

            data.append({
                "id": n.id,
                "sender": n.sender.username,
                "sender_avatar": sender_avatar,  # avatar người gửi
                "message": n.message,
                "post_title": n.post.title if n.post else "",
                "type": n.type,
                "is_read": n.is_read,
                "time": n.created_at.strftime("%H:%M:%S %d/%m/%Y"),
            })

        return Response(data)

# 🔹 Đánh dấu tất cả thông báo của user là đã đọc
class MarkAllNotificationsReadAPIView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        # Lấy tất cả thông báo chưa đọc của user hiện tại
        unread_notifications = Notification.objects.filter(
            recipient=request.user,
            is_read=False
        )
        
        # Đánh dấu tất cả là đã đọc
        count = unread_notifications.update(is_read=True)
        
        return Response({
            "message": "Đã đánh dấu tất cả thông báo là đã đọc",
            "updated_count": count
        }, status=status.HTTP_200_OK)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def liked_posts(request):
    user = request.user
    posts = Post.objects.filter(likes_set__user=user, active=True).distinct()
    serializer = PostSerializer(posts, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_detail(request, user_id):
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)

    serializer = UserProfileSerializer(user)
    return Response(serializer.data)