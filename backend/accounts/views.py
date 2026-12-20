from django.shortcuts import render, get_object_or_404
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from companies.permissions import IsPlatformAdmin
from .serializers import (
        UserManagementSerializer, 
        UserCreateSerializer,
        UserResetPasswordSerializer
    )
from rest_framework import status

User = get_user_model()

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

@api_view(["GET"])
@permission_classes([IsPlatformAdmin])
def user_list(request):
    users = User.objects.all().order_by("-date_joined")

    serializer = UserManagementSerializer(users, many=True)

    return Response(serializer.data)

@api_view(["POST"])
@permission_classes([IsPlatformAdmin])
def user_create(request):
    serializer = UserCreateSerializer(data=request.data)

    if serializer.is_valid():
        user = serializer.save()

        return Response(
            UserManagementSerializer(user).data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )

@api_view(["GET"])
@permission_classes([IsPlatformAdmin])
def user_detail(request, user_id):
    user = get_object_or_404(User, id=user_id)

    serializer = UserManagementSerializer(user)

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )

@api_view(["PATCH"])
@permission_classes([IsPlatformAdmin])
def user_update(request, user_id):
    user = get_object_or_404(User, id=user_id)
    
    if user.is_superuser and user.id != request.user.id:
        return Response(
            {"detail": "You cannot modify another Super Admin account."},
            status=status.HTTP_403_FORBIDDEN
        )

    serializer = UserManagementSerializer(
        user,
        data=request.data,
        partial = True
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
def user_deactivate(request, user_id):
    user = get_object_or_404(User, id=user_id)
    if user.is_superuser:
        return Response(
            {"detail": "Super Admin accounts cannot be deactivated."},
            status=status.HTTP_403_FORBIDDEN
        )
    user.is_active = False
    user.save(update_fields=["is_active"])

    return Response(
        {
            "message": "User deactivated successfully.",
            "is_active": user.is_active
        },
        status=status.HTTP_200_OK
    )

@api_view(["PATCH"])
@permission_classes([IsPlatformAdmin])
def user_activate(request, user_id):
    user=get_object_or_404(User, id=user_id)

    user.is_active = True
    user.save(update_fields=["is_active"])

    return Response(
        {
            "message": "User activated successfully.",
            "is_active":user.is_active
        },
        status=status.HTTP_200_OK
    )

@api_view(["POST"])
@permission_classes([IsPlatformAdmin])
def user_reset_password(request, user_id):
    user = get_object_or_404(User, id=user_id)

    if user.is_superuser:
        return Response(
            {"detail": "Super Admin passwords cannot be reset through this API."},
            status=status.HTTP_403_FORBIDDEN
        )

    serializer = UserResetPasswordSerializer(
        data=request.data,
        context={"user": user}
    )

    if serializer.is_valid():
        user.set_password(
            serializer.validated_data["new_password"]
        )
        user.save(update_fields=["password"])

        return Response(
            {"message": "Password reset successfully."},
            status=status.HTTP_200_OK
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )

@api_view(["GET"])
@permission_classes([IsPlatformAdmin])
def user_dashboard_stats(request):
    return Response({
        "total_users": User.objects.count(),
        "active_users": User.objects.filter(is_active=True).count(),
        "inactive_users": User.objects.filter(is_active=False).count(),
        "super_admins": User.objects.filter(is_superuser=True).count(),
        "regular_users": User.objects.filter(is_superuser=False).count()
    }, status=status.HTTP_200_OK)

# Create your views here.
