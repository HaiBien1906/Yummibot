from rest_framework import serializers
from core.models import *
from core.submodels import *

class SlideSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(required=False)
    title = serializers.CharField(required=False)
    image_slide = serializers.ImageField(required=False)
    order = serializers.IntegerField(required=False)
    is_active = serializers.BooleanField(required=False)

    class Meta:
        model = Slide
        fields = '__all__'

    def create(self, validated_data):
        try:
            return Slide.objects.create(**validated_data)
        except Exception as error:
            print("SlideSerializer_create_error:", error)
            return None

    def update(self, instance, validated_data):
        try:
            slide_id = validated_data.get('id')
            title = validated_data.get('title')
            image_slide = validated_data.get('image_slide')
            order = validated_data.get('order')
            is_active = validated_data.get('is_active')

            # Lấy đúng Slide theo id truyền vào
            slide = Slide.objects.get(pk=slide_id)

            # Cập nhật dữ liệu
            if title is not None:
                slide.title = title

            if image_slide is not None:
                slide.image_slide = image_slide

            if order is not None:
                slide.order = order

            if is_active is not None:
                slide.is_active = is_active

            slide.save()
            return slide

        except Slide.DoesNotExist:
            return None
        except Exception as error:
            print("SlideSerializer_update_error:", error)
            return None

    def delete(self, request):
        try:
            print("id: ",self.validated_data['id'])
            model = Slide.objects.get(pk=self.validated_data['id'])
            model.delete()
            return True
        except Exception as error:
            print("SlideSerializers_delete_error: ",error)
            return None
    
    def set_active(self, is_active):
        try:
            slide = Slide.objects.get(pk=self.validated_data['id'])
            slide.is_active = is_active
            slide.save()
            return slide
        except Exception as error:
            print("SlideSerializer_set_active_error:", error)
            return None