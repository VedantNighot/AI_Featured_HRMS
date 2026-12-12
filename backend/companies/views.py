from django.shortcuts import render
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Company
from .serializers import CompanySerializer

@api_view(["GET"])
def company_list(request):
    if request.user.is_superuser:
        companies = Company.objects.all()
    else:
        companies = Company.objects.filter(
            memberships__user = request.user,
            memberships__is_active=True,
            is_active=True
        )
    serializer = CompanySerializer(companies,many=True)
    return Response(serializer.data)
# Create your views here.
