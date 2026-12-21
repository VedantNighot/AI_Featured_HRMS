from django.shortcuts import render
from rest_framework.decorators import api_view, permission_classes
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated

from rest_framework.response import Response
from .models import Company, CompanyMembership
from .serializers import CompanySerializer, CompanyMembershipSerializer

from rest_framework import status
from .permissions import IsPlatformAdmin
from django.shortcuts import get_object_or_404

from django.contrib.auth import get_user_model
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.decorators import parser_classes
from uuid import UUID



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

@api_view(["POST"])
@permission_classes([IsPlatformAdmin])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def company_create(request):
    serializer = CompanySerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )
    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )
@api_view(["GET"])
def company_detail(request,company_id):
    if request.user.is_superuser:
        companies = Company.objects.all()
    else:
        companies = Company.objects.filter(
            memberships__user=request.user,
            memberships__is_active=True,
            is_active=True
        )
    company=get_object_or_404(companies, id=company_id)
    serializer = CompanySerializer(company)

    return Response(serializer.data)

@api_view(["PUT", "PATCH"])
@permission_classes([IsPlatformAdmin])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def company_update(request, company_id):
    company = get_object_or_404(Company, id=company_id)

    serializer=CompanySerializer(
        company,
        data=request.data,
        partial=request.method == "PATCH"
    )

    if serializer.is_valid():
        serializer.save()
        return Response(
            serializer.data, 
            status=status.HTTP_200_OK
        )
    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )

@api_view(["PATCH"])
@permission_classes([IsPlatformAdmin])
def company_deactivate(request, company_id):
    company = get_object_or_404(Company,id=company_id)

    company.is_active = False
    company.save(update_fields=["is_active","updated_at"])

    return Response(
        {"message":"Company deactivated successfully"},
        status=status.HTTP_200_OK
    )

@api_view(["PATCH"])
@permission_classes([IsPlatformAdmin])
def company_activate(request, company_id):
    company = get_object_or_404(Company, id=company_id)
    
    company.is_active = True
    company.save(update_fields=["is_active","updated_at"])

    return Response(
        {"message":"Company activate successfully. "},
        status=status.HTTP_200_OK
    )

# 
@api_view(["POST"])
@permission_classes([IsPlatformAdmin])
def membership_create(request):
    serializer = CompanyMembershipSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )
    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )

@api_view(["GET"])
@permission_classes([IsPlatformAdmin])
def membership_list(request):
    memberships = CompanyMembership.objects.select_related(
        "company",
        "user"
    ).all()

    user_id = request.query_params.get("user")
    company_id = request.query_params.get("company")

    if user_id:
        try:
            user_id = int(user_id)
            if user_id <= 0:
                raise ValueError
        except (ValueError, TypeError):
            return Response(
                {"user":"Invalid user ID."},
                status=status.HTTP_400_BAD_REQUEST
            )
        memberships = memberships.filter(user_id=user_id)

    if company_id is not None:
        try:
            company_id = UUID(company_id)
        except (ValueError, TypeError):
            return Response(
                {"company":"Invalid Company UUID."},
                status= status.HTTP_400_BAD_REQUEST
            )
        memberships = memberships.filter(company_id=company_id)

    serializer = CompanyMembershipSerializer(
        memberships,
        many=True
    )
    return Response(serializer.data)

@api_view(["PATCH"])
@permission_classes([IsPlatformAdmin])
def membership_update_status(request, membership_id):
    membership = get_object_or_404(
        CompanyMembership,
        id=membership_id
    )
    serializer = CompanyMembershipSerializer(
        membership,
        data={"is_active":request.data.get("is_active")},
        partial=True
    )

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )

@api_view(["PATCH"])
@permission_classes([IsPlatformAdmin])
def membership_update_role(request, membership_id):
    membership = get_object_or_404(
        CompanyMembership,
        id=membership_id
    )

    serializer = CompanyMembershipSerializer(
        membership,
        data={"role": request.data.get("role")},
        partial=True
    )

    if serializer.is_valid():
        serializer.save()
        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )

@api_view(['GET'])
@permission_classes([IsPlatformAdmin])
def dashboard_stats(request):
    User = get_user_model()

    return Response({
        "total_companies":Company.objects.count(),

        "active_companies":Company.objects.filter(
            is_active =True
        ).count(),

        "inactive_companies":Company.objects.filter(
            is_active=False
        ).count(),

        "total_users":User.objects.count(),

        "active_users":User.objects.filter(
            is_active=True
        ).count(),

        "inactive_users":User.objects.filter(
            is_active=False
        ).count(),
    })

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_memberships(request):

    memberships = CompanyMembership.objects.filter(
        user=request.user,
        is_active=True,
        company__is_active=True
    ).select_related("company", "user")

    serializer = CompanyMembershipSerializer(
        memberships,
        many=True
    )

    return Response(serializer.data)