from django.urls import path
from .views import *
from .views import WeeklyStatsView

get_statistical_data_count_api = StatisticalViewSet.as_view({
    'get': 'get_statistical_data_count_api',
})

get_tag_post_count_api = TagCountViewSet.as_view({
    'get': 'get_tag_post_count_api',
})

urlpatterns = [
    path('get_statistical_data_count_api/', get_statistical_data_count_api),
    path('get_tag_post_count_api/', get_tag_post_count_api),
    path('weekly/', WeeklyStatsView.as_view(), name='weekly-stats'),
]
