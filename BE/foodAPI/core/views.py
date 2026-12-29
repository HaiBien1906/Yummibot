from django.shortcuts import render
from django.http import JsonResponse, HttpResponse
import requests
from rest_framework.decorators import api_view
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework.views import APIView
from django.contrib.auth import authenticate 
from rest_framework.response import Response
from rest_framework import status, permissions
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import RegisterSerializer, UserProfileSerializer, ProfileSerializer, UserDeleteSerializer
from django.views.decorators.csrf import csrf_exempt
import json
from rest_framework import viewsets
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.permissions import IsAuthenticated, AllowAny

from django.contrib.auth.models import User
from rest_framework.decorators import action, permission_classes
from django.conf import settings

import hmac
import hashlib
import base64
import time
from urllib.parse import quote_plus
from .serializers import PasswordResetRequestSerializer, PasswordResetConfirmSerializer
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.core.mail import send_mail
from django.conf import settings
from django.shortcuts import render
from rest_framework.permissions import AllowAny

def create_url_signature(url, secret_key):
    url_with_secret = url + secret_key
    sha256_hash = hashlib.sha256(url_with_secret.encode()).hexdigest()
    signed_url = url + "?signature=" + sha256_hash
    return signed_url

class RegisterAPIView(APIView):
    permission_classes = [AllowAny]  # ✅ Cho phép người chưa đăng nhập gọi

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({"message": "Đăng ký thành công"}, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class LoginAPIView(APIView):
    """
    API đăng nhập cho người dùng, trả về access và refresh token nếu đăng nhập thành công
    """

    def post(self, request):
        # Nhận dữ liệu username và password từ request
        username = request.data.get('username')
        password = request.data.get('password')

        # Xác thực người dùng
        user = authenticate(username=username, password=password)

        if user is not None:
            # Tạo JWT tokens (refresh và access) cho người dùng đã xác thực
            refresh = RefreshToken.for_user(user)
            return Response({
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }, status=status.HTTP_200_OK)
        else:
            return Response(
                {'error': 'Sai tên đăng nhập hoặc mật khẩu'},
                status=status.HTTP_401_UNAUTHORIZED
            )

class UserViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = RegisterSerializer

    def get_queryset(self):
        return User.objects.all()

    @action(methods=['GET'], detail=False, url_path='user_get_all_api', url_name='user_get_all_api')
    def user_get_all_api(self, request, *args, **kwargs):
        users = User.objects.all()
        serializer = self.get_serializer(users, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

class UserDeleteAPIView(APIView):
    def delete(self, request, *args, **kwargs):
        serializer = UserDeleteSerializer(data=request.data)
        if serializer.is_valid():
            try:
                serializer.delete()
                return Response({'message': 'Deleted successfully!'}, status=status.HTTP_200_OK)
            except serializers.ValidationError as error:
                return Response(error.detail, status=status.HTTP_400_BAD_REQUEST)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

# 
class UserProfileViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    queryset = User.objects.all()
    serializer_class = UserProfileSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)  # hỗ trợ upload avatar
    lookup_field = "username" 

    def user_update_profile(self, request, *args, **kwargs):
        user = self.get_object()
        serializer = self.get_serializer(user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response(serializer.data, status=status.HTTP_200_OK)

    
    @action(detail=False, methods=['GET'], url_path='profile_user_get_username_api', url_name='profile_user_get_username_api')
    def profile_user_get_username_api(self, request, username=None):
        try:
            print("username: ",username)
            user = User.objects.get(username=username)  
            serializer = UserProfileSerializer(user)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

class PasswordResetRequestView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data['email']
        user = User.objects.get(email=email)

        # Tạo uid và token
        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)

        reset_link = f"http://localhost:5173/reset-password/{uid}/{token}/"

        # Gửi email
        send_mail(
            subject="Reset mật khẩu",
            message=f"Click vào link sau để reset mật khẩu của bạn: {reset_link}",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[email],
        )

        return Response({"message": "Đã gửi link reset mật khẩu qua email."}, status=status.HTTP_200_OK)

class PasswordResetConfirmView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request, uidb64, token):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            uid = force_str(urlsafe_base64_decode(uidb64))
            user = User.objects.get(pk=uid)
        except (User.DoesNotExist, ValueError, TypeError, OverflowError):
            return Response({"error": "Link không hợp lệ"}, status=status.HTTP_400_BAD_REQUEST)

        if not default_token_generator.check_token(user, token):
            return Response({"error": "Token không hợp lệ hoặc đã hết hạn"}, status=status.HTTP_400_BAD_REQUEST)

        # Đổi mật khẩu
        user.set_password(serializer.validated_data['new_password'])
        user.save()

        return Response({"message": "Mật khẩu đã được đặt lại thành công."}, status=status.HTTP_200_OK)

def google_login_test(request):
    return render(request, "google_login_test.html")

#login google
class GoogleView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        token_google = request.data.get("token_google")
        if not token_google:
            return Response({'message': 'Missing token'}, status=400)

        google_verification_url = f"https://oauth2.googleapis.com/tokeninfo?id_token={token_google}"
        google_response = requests.get(google_verification_url)
        google_data = google_response.json()

        if google_response.status_code != 200 or 'error' in google_data:
            return Response({'message': 'Invalid Google token'}, status=401)

        email = google_data.get("email")
        if not email:
            return Response({'message': 'Email not found'}, status=400)

        # create or get user
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            user = User(
                username=email,
                email=email,
                first_name=google_data.get("given_name", ""),
                last_name=google_data.get("family_name", ""),
                password=make_password(BaseUserManager().make_random_password())
            )
            user.save()

        token = RefreshToken.for_user(user)

        return Response({
            "access": str(token.access_token),
            "refresh": str(token),
            "username": user.username,
            "user": {
                "username": user.username,
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name
            }
        }, status=200)   

#login admin
class AdminLoginAPIView(APIView):
    """
    API đăng nhập cho admin, trả về access và refresh token nếu đăng nhập thành công
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        # Nhận dữ liệu username và password từ request
        username = request.data.get('username')
        password = request.data.get('password')

        # Xác thực người dùng
        user = authenticate(username=username, password=password)

        if user is not None and user.is_staff:
            # Tạo JWT tokens (refresh và access) cho người dùng đã xác thực
            refresh = RefreshToken.for_user(user)
            return Response({
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }, status=status.HTTP_200_OK)
        else:
            return Response(
                {'error': 'Sai tên đăng nhập hoặc mật khẩu, hoặc không có quyền admin'},
                status=status.HTTP_401_UNAUTHORIZED
            )