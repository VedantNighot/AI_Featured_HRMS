from rest_framework.permissions import BasePermission

class IsPlatformAdmin(BasePermission):
    message = "Only platform administrators can perform this action. "

    def has_permission(self, request, view):
        return bool(
            request.user.is_authenticated
            and request.user.is_superuser
        )