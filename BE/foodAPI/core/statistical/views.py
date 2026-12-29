from django.shortcuts import render, get_object_or_404
from django.conf import settings
from rest_framework.response import Response
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.permissions import IsAuthenticated
from django.db.models import Q, Count
from rest_framework import viewsets
from rest_framework.views import APIView
from rest_framework.parsers import MultiPartParser, FormParser
from django.contrib.auth.models import User
from django.db.models import Count
from datetime import datetime, timedelta
from django.utils import timezone

from core.models import *
from .serializers import *

class StatisticalViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    @action(detail=False, methods=['get'], url_path='get_statistical_data_count_api', url_name='get_statistical_data_count_api')
    def get_statistical_data_count_api(self, request):
        try:
            user_count = User.objects.count()
            post_count = Post.objects.count()
            tag_count = Tag.objects.count()

            data = {
                "total_users": user_count,
                "total_posts": post_count,
                "total_tags": tag_count,
            }
            return Response(data, status=status.HTTP_200_OK)

        except Exception as error:
            print("Statistics API Error:", error)
            return Response({"error": "Unable to fetch statistics"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class TagCountViewSet(viewsets.ModelViewSet):
    queryset = Tag.objects.all()
    serializer_class = TagSerializer

    @action(detail=False, methods=["get"], url_path="get_tag_post_count_api", url_name="get_tag_post_count_api")
    def get_tag_post_count_api(self, request):
        try:
            tags = Tag.objects.annotate(post_count=Count("posts"))

            data = [
                {
                    "id": tag.id,
                    "name": tag.name,
                    "post_count": tag.post_count
                }
                for tag in tags
            ]

            return Response(data, status=200)
        
        except Exception as e:
            print("TagViewSet_tag_post_count_error:", e)
            return Response({"error": "Internal server error"}, status=500)
        
class WeeklyStatsView(APIView):
    """
    API để lấy thống kê tổng hợp lượt tim và bình luận theo tuần
    GET /api/stats/weekly/?start_date=2024-01-01
    """
    
    def get(self, request):
        # Lấy tham số start_date từ query params (mặc định là tuần hiện tại)
        start_date_str = request.query_params.get('start_date')
        
        if start_date_str:
            try:
                start_date = datetime.strptime(start_date_str, '%Y-%m-%d').date()
            except ValueError:
                return Response(
                    {"error": "Invalid date format. Use YYYY-MM-DD"}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
        else:
            # Tính ngày Thứ 2 của tuần hiện tại
            today = timezone.now().date()
            start_date = today - timedelta(days=today.weekday())
        
        # Tính ngày Chủ nhật (kết thúc tuần)
        end_date = start_date + timedelta(days=6)
        
        # Thống kê TỔNG likes theo ngày trong tuần (tất cả bài post)
        likes_stats = Like.objects.filter(
            created_at__date__gte=start_date,
            created_at__date__lte=end_date,
            post__active=True  # Chỉ tính các post active
        ).extra(
            select={'day': 'DATE(core_like.created_at)'}
        ).values('day').annotate(
            count=Count('id')
        ).order_by('day')
        
        # Thống kê TỔNG comments theo ngày trong tuần (chỉ comment gốc)
        comments_stats = Comment.objects.filter(
            post__active=True,  # Chỉ tính các post active
            parent__isnull=True,  # Chỉ lấy comment gốc
            created_at__date__gte=start_date,
            created_at__date__lte=end_date
        ).extra(
            select={'day': 'DATE(core_comment.created_at)'}
        ).values('day').annotate(
            count=Count('id')
        ).order_by('day')
        
        # Thống kê TỔNG số bài post được tạo trong tuần
        posts_stats = Post.objects.filter(
            active=True,
            created_at__date__gte=start_date,
            created_at__date__lte=end_date
        ).extra(
            select={'day': 'DATE(core_post.created_at)'}
        ).values('day').annotate(
            count=Count('id')
        ).order_by('day')
        
        # Tạo dict để dễ tra cứu
        likes_dict = {str(item['day']): item['count'] for item in likes_stats}
        comments_dict = {str(item['day']): item['count'] for item in comments_stats}
        posts_dict = {str(item['day']): item['count'] for item in posts_stats}
        
        # Tạo dữ liệu cho 7 ngày trong tuần (T2 - CN)
        weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
        result = []
        
        total_likes = 0
        total_comments = 0
        total_posts = 0
        
        for i in range(7):
            current_date = start_date + timedelta(days=i)
            date_str = str(current_date)
            
            likes_count = likes_dict.get(date_str, 0)
            comments_count = comments_dict.get(date_str, 0)
            posts_count = posts_dict.get(date_str, 0)
            
            total_likes += likes_count
            total_comments += comments_count
            total_posts += posts_count
            
            result.append({
                'day': weekdays[i],
                'date': date_str,
                'posts': posts_count,
                'likes': likes_count,
                'comments': comments_count
            })
        
        return Response({
            'week_start': str(start_date),
            'week_end': str(end_date),
            'total_summary': {
                'total_posts': total_posts,
                'total_likes': total_likes,
                'total_comments': total_comments
            },
            'daily_stats': result
        })
