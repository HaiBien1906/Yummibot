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

from core.models import *
from .serializers import *

class SlideUserViewSet(viewsets.ModelViewSet):
    serializer_class = SlideSerializer

    @action(detail=False, methods=['get'], url_path='get_slides_all_api', url_name='get_slides_all_api')
    def get_slides_all_api(self, request):
        try:
            slides = Slide.objects.filter(is_active=True).order_by('order')
            serializer = SlideSerializer(slides, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as error:
            print("SlideViewSet_get_all_slides_api_error:", error)
            return Response({"error": "An error occurred while fetching slides."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class SlideViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = SlideSerializer

    @action(detail=False, methods=['get'], url_path='get_slides_all_for_admin_api', url_name='get_slides_all_for_admin_api')
    def get_slides_all_for_admin_api(self, request):
        try:
            slides = Slide.objects.all().order_by('order')
            serializer = SlideSerializer(slides, many=True)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as error:
            print("SlideViewSet_get_all_slides_api_error:", error)
            return Response({"error": "An error occurred while fetching slides."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    @action(detail=False, methods=['post'], url_path='create_slide_api', url_name='create_slide_api')
    def create_slide_api(self, request):
        serializer = SlideSerializer(data=request.data)
        if serializer.is_valid():
            slide = serializer.create(serializer.validated_data)
            if slide:
                return Response({"message": "Add successfully!"}, status=status.HTTP_201_CREATED)
            else:
                return Response({"error": "Failed to create slide."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['put'], url_path='update_slide_api', url_name='update_slide_api')
    def update_slide_api(self, request):
        serializer = SlideSerializer(data=request.data)
        if serializer.is_valid():
            slide = get_object_or_404(Slide, pk=serializer.validated_data['id'])
            updated_slide = serializer.update(slide, serializer.validated_data)
            if updated_slide:
                return Response({"message": "Update successfully!"}, status=status.HTTP_200_OK)
            else:
                return Response({"error": "Failed to update slide."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['delete'], url_path='delete_slide_api', url_name='delete_slide_api')
    def delete_slide_api(self, request, *args, **kwargs):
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
            print("SlideViewSet_delete_api_error: ", error)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['put'], url_path='set_active_slide_api', url_name='set_active_slide_api')
    def set_active_slide_api(self, request):
        serializer = SlideSerializer(data=request.data)
        if serializer.is_valid():
            is_active = serializer.validated_data.get('is_active', True)
            slide = get_object_or_404(Slide, pk=serializer.validated_data['id'])
            slide.is_active = is_active
            slide.save()
            return Response({"message": "Slide active status updated successfully!"}, status=status.HTTP_200_OK)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

