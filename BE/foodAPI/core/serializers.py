from django.contrib.auth.models import User, Group, Permission
from django.core.validators import EmailValidator
# from django.db.models import fields
# from django.utils.crypto import get_random_string
# from requests.api import request
from rest_framework import serializers
# from rest_framework.validators import UniqueValidator
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken
import socket
import calendar
import time
from getmac import get_mac_address as gma

from core.models import *

def _token_get_exp(access_token):
    try:
        access_token = AccessToken(access_token)
        return access_token["exp"]
    except Exception as error:
        print("===_token_get_exp", error)
        return None

class UserDeleteSerializer(serializers.Serializer):  # Không sử dụng ModelSerializer
    id = serializers.IntegerField(required=True)  # Chỉ cần trường `id`

    def delete(self):
        try:
            user_id = self.validated_data['id']
            user = User.objects.get(pk=user_id)
            user.delete()
            return True
        except User.DoesNotExist:
            raise serializers.ValidationError({'error': f"User with id {user_id} does not exist."})
        except Exception as error:
            raise serializers.ValidationError({'error': 'An unexpected error occurred.'})

class ProfileSerializer(serializers.ModelSerializer):
    birthday = serializers.DateField(input_formats=['%d/%m/%Y', '%Y-%m-%d'])

    class Meta:
        model = Profile
        fields = ['birthday', 'address', 'phone_number', 'avatar']

class RegisterSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer(source="user_w_profile")

    class Meta:
        model = User
        fields = ['id','username', 'first_name', 'last_name', 'email', 'password', 'profile']
        extra_kwargs = {'password': {'write_only': True}}

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username đã tồn tại, vui lòng chọn tên khác.")
        return value

    def create(self, validated_data):
        # tách profile ra khỏi validated_data
        profile_data = validated_data.pop('user_w_profile', {})

        # tạo user
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()

        # tạo profile
        Profile.objects.create(user=user, **profile_data)

        return user

class UserProfileSerializer(serializers.ModelSerializer):
    profile = ProfileSerializer(source="user_w_profile")

    class Meta:
        model = User
        fields = ['id', 'first_name', 'last_name', 'email', 'profile']

    def to_representation(self, instance):
        # đảm bảo luôn có profile
        if not hasattr(instance, "user_w_profile"):
            Profile.objects.create(user=instance)
        return super().to_representation(instance)

    def update(self, instance, validated_data):
        # cập nhật user
        instance.first_name = validated_data.get('first_name', instance.first_name)
        instance.last_name = validated_data.get('last_name', instance.last_name)
        instance.email = validated_data.get('email', instance.email)
        instance.save()

        # cập nhật profile
        profile_data = validated_data.pop('user_w_profile', {})
        profile, created = Profile.objects.get_or_create(user=instance)

        for attr, value in profile_data.items():
            setattr(profile, attr, value)
        profile.save()

        return instance

class PasswordResetRequestSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validate_email(self, value):
        if not User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email không tồn tại trong hệ thống.")
        return value

class PasswordResetConfirmSerializer(serializers.Serializer):
    new_password = serializers.CharField(write_only=True, min_length=6, max_length=128)
    confirm_password = serializers.CharField(write_only=True)

    def validate(self, data):
        if data['new_password'] != data['confirm_password']:
            raise serializers.ValidationError("Mật khẩu xác nhận không khớp.")
        return data