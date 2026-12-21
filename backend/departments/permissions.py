from rest_framework.permissions import BasePermission, SAFE_METHODS
from companies.models import CompanyMembership


class DepartmentPermission(BasePermission):

    message = "You do not have permission to access this department."

    def has_permission(self, request, view):

        if not request.user.is_authenticated:
            return False

        company_id = view.kwargs.get("company_id")

        if not company_id:
            return False

        membership = CompanyMembership.objects.filter(
            user=request.user,
            company_id=company_id,
            is_active=True,
            company__is_active=True
        ).first()

        if not membership:
            return False

        if request.method in SAFE_METHODS:
            return membership.role in [
                "company_admin",
                "hr_manager",
                "manager"
            ]

        return membership.role in [
            "company_admin",
            "hr_manager"
        ]