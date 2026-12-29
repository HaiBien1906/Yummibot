from django.conf.urls import include
from django.urls import path

from rest_framework import permissions

# from .serializers import MyTokenObtainPairView
from .views import *
from .views import google_login_test

user_update_profile = UserProfileViewSet.as_view({
    'put': 'user_update_profile'
})

profile_user_get_username_api = UserProfileViewSet.as_view({
    'get': 'profile_user_get_username_api'
})

user_get_all_api = UserViewSet.as_view({
    'get': 'user_get_all_api'
})

urlpatterns = [
    path('post/', include('core.postFood.urls')),
    path('slide/', include('core.slides.urls')),
    path('statistical/', include('core.statistical.urls')),
    path('auth/login/', LoginAPIView.as_view(), name='api-login'),
    path('auth/register/', RegisterAPIView.as_view(), name='api-register'),

    #update profile
    path('user/update_profile_user_by_username_api/<str:username>/', user_update_profile, name='user-update-profile'),
    path('user/profile_user_get_username_api/<str:username>/', profile_user_get_username_api),# get profile by username

    #get_all_user
    path('user/user_get_all_api/', user_get_all_api),

    #delete account
    path('user/user_delete_by_id_api/', UserDeleteAPIView.as_view(), name='user-delete-api'),

    # reset password
    path('auth/password-reset/', PasswordResetRequestView.as_view(), name='password-reset-request'),
    path('auth/password-reset-confirm/<uidb64>/<token>/', PasswordResetConfirmView.as_view(), name='password-reset-confirm'),

    # api login account google
    path('auth/google/', GoogleView.as_view(), name='google'),
    path("test/google-login/", google_login_test),

    # api login admin 
    path('auth/admin-login/', AdminLoginAPIView.as_view(), name='admin-api-login'),
]