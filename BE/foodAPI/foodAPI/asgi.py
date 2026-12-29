import os
import django
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from django.core.asgi import get_asgi_application
from core.postFood import routing as postFood_routing

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'foodAPI.settings')
django.setup()

application = ProtocolTypeRouter({
    "http": get_asgi_application(),
    "websocket": AuthMiddlewareStack(
        URLRouter(postFood_routing.websocket_urlpatterns)
    ),
})
