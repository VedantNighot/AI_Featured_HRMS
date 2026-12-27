from rest_framework.permissions import BasePermission, SAFE_METHODS

from companies.models import CompanyMembership


class EmployeePermission(BasePermission):

    message = "You do not have permission to perform this action."

    def has_permission(self, request, view):

        if not request.user.is_authenticated:
            return False

        if not request.user.is_active:
            return False

        if request.user.is_superuser:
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

        if membership is None:
            return False

        view.company_membership = membership

        if request.method in SAFE_METHODS:
            return membership.role in [
                "company_admin",
                "hr_manager",
                "manager",
                "employee",
            ]

        return membership.role in [
            "company_admin",
            "hr_manager",
        ]

    def has_object_permission(self, request, view, obj):

        membership = getattr(
            view, "company_membership", None
        )

        if membership is None:
            return False

        employee = getattr(obj, "employee", obj)

        if employee.company_id != membership.company_id:
            return False

        role = membership.role

        if role in ["company_admin", "hr_manager"]:
            return True

        if request.method not in SAFE_METHODS:
            return False

        if role == "manager":

            manager = employee.reporting_manager

            return (
                manager is not None
                and manager.company_id == membership.company_id
                and manager.user_id == request.user.id
            )

        if role == "employee":
            return employee.user_id == request.user.id

        return False


class EmployeeSensitiveDataPermission(EmployeePermission):

    message = (
        "You do not have permission to access sensitive employee data."
    )

    def has_permission(self, request, view):

        if not super().has_permission(request, view):
            return False

        return view.company_membership.role in [
            "company_admin",
            "hr_manager",
        ]

    def has_object_permission(self, request, view, obj):

        membership = getattr(
            view, "company_membership", None
        )

        if membership is None:
            return False

        if membership.role not in [
            "company_admin",
            "hr_manager",
        ]:
            return False

        return super().has_object_permission(
            request, view, obj
        )


class EmployeeMasterDataPermission(EmployeePermission):

    message = (
        "You do not have permission to manage employee master data."
    )

    def has_permission(self, request, view):

        if not super().has_permission(request, view):
            return False

        role = view.company_membership.role

        if request.method in SAFE_METHODS:
            return role in [
                "company_admin",
                "hr_manager",
                "manager",
            ]

        return role in [
            "company_admin",
            "hr_manager",
        ]

    def has_object_permission(self, request, view, obj):

        if not self.has_permission(request, view):
            return False

        return (
            obj.company_id
            == view.company_membership.company_id
        )