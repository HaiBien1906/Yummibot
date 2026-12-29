from django.urls import path
from .views import *

get_slides_all_api = SlideUserViewSet.as_view({
    'get': 'get_slides_all_api',
})

get_slides_all_for_admin_api = SlideViewSet.as_view({
    'get': 'get_slides_all_for_admin_api',  
})

create_slide_api = SlideViewSet.as_view({
    'post': 'create_slide_api',
})

update_slide_api = SlideViewSet.as_view({
    'put': 'update_slide_api',
})

delete_slide_api = SlideViewSet.as_view({
    'delete': 'delete_slide_api',
})

set_active_slide_api = SlideViewSet.as_view({
    'put': 'set_active_slide_api',
})

urlpatterns = [
    path('get_slides_all_api/', get_slides_all_api),
    #for admin
    path('get_slides_all_for_admin_api/', get_slides_all_for_admin_api),
    path('create_slide_api/', create_slide_api),
    path('update_slide_api/', update_slide_api),
    path('delete_slide_api/', delete_slide_api),
    path('set_active_slide_api/', set_active_slide_api),
]