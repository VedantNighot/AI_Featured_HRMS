from django.shortcuts import render

from rest_framework.decorators import api_view
from rest_framework.response import Response

@api_view(["GET"])
def user_profile(request):
    user = request.user
    return Response({
        "id":user.id,
        "username":user.username,
        "email":user.email,
        "first_name":user.first_name,
        "last_name":user.last_name,
        "is_superuser":user.is_superuser
    })

# Create your views here.
