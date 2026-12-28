from django.db import IntegrityError, transaction

from rest_framework import generics, serializers, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response


from .models import Department
from .serializers import DepartmentSerializer
from .permissions import DepartmentPermission
from employees.models import Employee



class DepartmentListCreateView(generics.ListCreateAPIView):

    serializer_class = DepartmentSerializer

    permission_classes = [
        IsAuthenticated,
        DepartmentPermission,
    ]

    def get_queryset(self):
        return Department.objects.filter(
            company_id=self.kwargs["company_id"]
        ).select_related("company")

    def perform_create(self, serializer):

        company_id = self.kwargs["company_id"]
        name = serializer.validated_data["name"]
        code = serializer.validated_data["code"]

        departments = self.get_queryset()

        if departments.filter(name__iexact=name).exists():
            raise serializers.ValidationError({
                "name": "Department name already exists."
            })

        if departments.filter(code__iexact=code).exists():
            raise serializers.ValidationError({
                "code": "Department code already exists."
            })

        try:
            with transaction.atomic():
                serializer.save(company_id=company_id)

        except IntegrityError:
            raise serializers.ValidationError({
                "detail": "Department could not be created due to a database constraint."
            })


class DepartmentDetailUpdateView(generics.RetrieveUpdateAPIView):

    serializer_class = DepartmentSerializer

    permission_classes = [
        IsAuthenticated,
        DepartmentPermission,
    ]

    lookup_url_kwarg = "department_id"

    def get_queryset(self):
        return Department.objects.filter(
            company_id=self.kwargs["company_id"]
        ).select_related("company")

    def perform_update(self, serializer):

        department = serializer.instance

        name = serializer.validated_data.get(
            "name", department.name
        )

        code = serializer.validated_data.get(
            "code", department.code
        )

        departments = self.get_queryset().exclude(
            id=department.id
        )

        if departments.filter(name__iexact=name).exists():
            raise serializers.ValidationError({
                "name": "Department name already exists."
            })

        if departments.filter(code__iexact=code).exists():
            raise serializers.ValidationError({
                "code": "Department code already exists."
            })

        try:
            with transaction.atomic():
                serializer.save()

        except IntegrityError:
            raise serializers.ValidationError({
                "detail": "Department could not be updated due to a database constraint."
            })


class DepartmentStatusView(generics.GenericAPIView):

    serializer_class = DepartmentSerializer

    permission_classes = [
        IsAuthenticated,
        DepartmentPermission,
    ]

    lookup_url_kwarg = "department_id"

    def get_queryset(self):
        return Department.objects.filter(
            company_id=self.kwargs["company_id"]
        )

    def patch(self, request, *args, **kwargs):

        department = self.get_object()
        is_active = request.data.get("is_active")

        if not isinstance(is_active, bool):
            return Response(
                {"is_active": "A boolean value is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not is_active:
            has_active_employees = Employee.objects.filter(
                company_id=department.company_id,
                department=department,
                employment_status__in=[
                    Employee.EmploymentStatus.ACTIVE,
                    Employee.EmploymentStatus.PROBATION,
                    Employee.EmploymentStatus.NOTICE_PERIOD,
                ],
            ).exists()

            if has_active_employees:
                raise serializers.ValidationError({
                    "is_active": "Cannot deactivate this department because it is assigned to active employees."
                })

        department.is_active = is_active

        department.save(
            update_fields=["is_active", "updated_at"]
        )

        return Response({
            "message": (
                "Department activated successfully."
                if is_active
                else "Department deactivated successfully."
            ),
            "is_active": department.is_active
        }, status=status.HTTP_200_OK)