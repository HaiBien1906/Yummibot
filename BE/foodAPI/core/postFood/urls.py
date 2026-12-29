from django.urls import path
from .views import *

posts_get_all_api = PostsMVS.as_view({"get": "posts_get_all_api"})
posts_get_all_with_user_api = PostsMVS.as_view({"get": "posts_get_all_with_user_api"})
top_liked_posts = PostsMVS.as_view({"get": "top_liked_posts"})
upload_images = PostsMVS.as_view({"post": "upload_images"})
create_post = PostsMVS.as_view({"post": "create_post"})
tags_get_all_api = TagsMVS.as_view({"get": "tags_get_all_api"})
get_all_post_by_tag_id_api = PostsMVS.as_view({"get": "get_all_post_by_tag_id_api"})
tag_create_api = TagsMVS.as_view({"post": "tag_create_api"})
tag_update_api = TagsMVS.as_view({"patch": "tag_update_api"})
tag_delete_api = TagsMVS.as_view({"delete": "tag_delete_api"})
tag_get_by_id_api = TagsMVS.as_view({"get": "tag_get_by_id_api"})
update_active_api = PostsMVS.as_view({"patch": "update_active_api"})
posts_get_all_with_post_new_api = PostsMVS.as_view({"get": "posts_get_all_with_post_new_api"})
posts_get_all_with_post_today_api = PostsMVS.as_view({"get": "posts_get_all_with_post_today_api"})
posts_get_all_this_week_api = PostsMVS.as_view({"get": "posts_get_all_this_week_api"})
posts_get_all_this_month_api = PostsMVS.as_view({"get": "posts_get_all_this_month_api"})

urlpatterns = [
    #post
    path("posts_get_all_api/", posts_get_all_api, name="posts_get_all_api"),
    path("top_liked_posts/", top_liked_posts, name="top_liked_posts"),
    path("posts/<int:pk>/upload_images/", upload_images, name="upload_images"),
    path("posts/create_post/", create_post, name="create_post"),
    path("update_active_api/", update_active_api, name="update_active_api"),
    path("posts_get_all_with_user_api/", posts_get_all_with_user_api, name="posts_get_all_with_user_api"),
    path("posts_get_all_with_post_new_api/", posts_get_all_with_post_new_api), #new_post
    path("posts_get_all_with_post_today_api/", posts_get_all_with_post_today_api), #post_today
    path("posts_get_all_this_week_api/", posts_get_all_this_week_api), #post_this_week
    path("posts_get_all_this_month_api/", posts_get_all_this_month_api), #post_this_month

    #tag
    path("tags_get_all_api/", tags_get_all_api, name="tags_get_all_api"),
    path("get_all_post_by_tag_id_api/<int:tag_id>/", get_all_post_by_tag_id_api, name="get_all_post_by_tag_id_api"),
    path("tag_create_api/", tag_create_api, name="tag_create_api"),
    path("tag_update_api/", tag_update_api, name="tag_update_api"),
    path("tag_delete_api/", tag_delete_api, name="tag_delete_api"),
    path("tag_get_by_id_api/<int:id>/", tag_get_by_id_api, name="tag_get_by_id_api"),

    path("like/", LikeAPIView.as_view(), name="like_post_api"),
    # path("comment/", CommentAPIView.as_view({"post": "create"}), name="comment_api"),
    path("notifications/", NotificationListAPIView.as_view(), name="notification-list"),
    path("notifications/mark-all-read/", MarkAllNotificationsReadAPIView.as_view(), name="mark-all-notifications-read"),
    path("comment/", CommentAPIView.as_view(), name="comment_api"),
    path('<int:post_id>/comments/', PostCommentsAPIView.as_view()),
    path("create/", CreatePostAPI.as_view(), name="create_post_api"),
    path('liked-posts/', liked_posts, name='liked-posts'),
    path('user/<int:user_id>/', user_detail, name='user-detail'),
]
