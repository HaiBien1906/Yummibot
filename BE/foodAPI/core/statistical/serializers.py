from rest_framework import serializers
from core.models import *
from core.submodels import *
from core.postFood.serializers import TagSerializer

class PostStatsSerializer(serializers.Serializer):
    day = serializers.CharField()
    likes = serializers.IntegerField()
    comments = serializers.IntegerField()