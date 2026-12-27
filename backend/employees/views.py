from django.db import IntegrityError, transaction

from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Designation, Employee, EmploymentType
from .serializers import (DesignationSerializer, EmploymentTypeSerializer,)
from .permissions import EmployeeMasterDataPermission


class DesignationListCreateView(generics.ListCreateAPIView):

    serializer_class = DesignationSerializer

    permission_classes = [
        IsAuthenticated,
        EmployeeMasterDataPermission,
    ]

    def get_queryset(self):

        return Designation.objects.filter(
            company_id=self.company_membership.company_id
        ).select_related("company").order_by("name")

    def perform_create(self, serializer):

        company = self.company_membership.company

        name = serializer.validated_data["name"]
        code = serializer.validated_data["code"]

        queryset = Designation.objects.filter(
            company=company
        )

        if queryset.filter(name__iexact=name).exists():
            raise ValidationError({
                "name": "Designation name already exists."
            })

        if queryset.filter(code__iexact=code).exists():
            raise ValidationError({
                "code": "Designation code already exists."
            })

        try:
            with transaction.atomic():
                serializer.save(company=company)

        except IntegrityError:
            raise ValidationError({
                "detail": "Unable to create designation due to a database constraint."
            })


class DesignationDetailUpdateView(generics.RetrieveUpdateAPIView):

    serializer_class = DesignationSerializer

    permission_classes = [
        IsAuthenticated,
        EmployeeMasterDataPermission,
    ]

    lookup_url_kwarg = "designation_id"

    def get_queryset(self):

        return Designation.objects.filter(
            company_id=self.company_membership.company_id
        ).select_related("company")

    def perform_update(self, serializer):

        designation = serializer.instance

        name = serializer.validated_data.get(
            "name", designation.name
        )

        code = serializer.validated_data.get(
            "code", designation.code
        )

        queryset = Designation.objects.filter(
            company_id=self.company_membership.company_id
        ).exclude(id=designation.id)

        if queryset.filter(name__iexact=name).exists():
            raise ValidationError({
                "name": "Designation name already exists."
            })

        if queryset.filter(code__iexact=code).exists():
            raise ValidationError({
                "code": "Designation code already exists."
            })

        try:
            with transaction.atomic():
                serializer.save()

        except IntegrityError:
            raise ValidationError({
                "detail": "Unable to update designation due to a database constraint."
            })


class DesignationStatusView(generics.GenericAPIView):

    serializer_class = DesignationSerializer

    permission_classes = [
        IsAuthenticated,
        EmployeeMasterDataPermission,
    ]

    lookup_url_kwarg = "designation_id"

    def get_queryset(self):

        return Designation.objects.filter(
            company_id=self.company_membership.company_id
        )

    def patch(self, request, *args, **kwargs):

        designation = self.get_object()

        is_active = request.data.get("is_active")

        if not isinstance(is_active, bool):
            raise ValidationError({
                "is_active": "A valid boolean value is required."
            })

        if not is_active:

            has_active_employees = Employee.objects.filter(
                company_id=self.company_membership.company_id,
                designation=designation,
                employment_status__in=[
                    Employee.EmploymentStatus.ACTIVE,
                    Employee.EmploymentStatus.PROBATION,
                    Employee.EmploymentStatus.NOTICE_PERIOD,
                ]
            ).exists()

            if has_active_employees:
                raise ValidationError({
                    "is_active": (
                        "Cannot deactivate this designation because "
                        "it is assigned to active employees."
                    )
                })

        designation.is_active = is_active

        designation.save(
            update_fields=["is_active", "updated_at"]
        )

        action = "activated" if is_active else "deactivated"

        return Response(
            {
                "message": f"Designation {action} successfully.",
                "is_active": designation.is_active,
            },
            status=status.HTTP_200_OK
        )

class EmploymentTypeListCreateView(generics.ListCreateAPIView):

    serializer_class = EmploymentTypeSerializer

    permission_classes = [
        IsAuthenticated,
        EmployeeMasterDataPermission,
    ]

    def get_queryset(self):

        return EmploymentType.objects.filter(
            company_id=self.company_membership.company_id
        ).select_related("company").order_by("name")

    def perform_create(self, serializer):

        company = self.company_membership.company

        name = serializer.validated_data["name"]
        code = serializer.validated_data["code"]

        queryset = EmploymentType.objects.filter(
            company=company
        )

        if queryset.filter(name__iexact=name).exists():
            raise ValidationError({
                "name": "Employment type name already exists."
            })

        if queryset.filter(code__iexact=code).exists():
            raise ValidationError({
                "code": "Employment type code already exists."
            })

        try:
            with transaction.atomic():
                serializer.save(company=company)

        except IntegrityError:
            raise ValidationError({
                "detail": "Unable to create employment type due to a database constraint."
            })

class EmploymentTypeDetailUpdateView(generics.RetrieveUpdateAPIView):

    serializer_class = EmploymentTypeSerializer

    permission_classes = [
        IsAuthenticated,
        EmployeeMasterDataPermission,
    ]

    lookup_url_kwarg = "employment_type_id"

    def get_queryset(self):

        return EmploymentType.objects.filter(
            company_id=self.company_membership.company_id
        ).select_related("company")

    def perform_update(self, serializer):

        employment_type = serializer.instance

        name = serializer.validated_data.get(
            "name", employment_type.name
        )

        code = serializer.validated_data.get(
            "code", employment_type.code
        )

        queryset = EmploymentType.objects.filter(
            company_id=self.company_membership.company_id
        ).exclude(id=employment_type.id)

        if queryset.filter(name__iexact=name).exists():
            raise ValidationError({
                "name": "Employment type name already exists."
            })

        if queryset.filter(code__iexact=code).exists():
            raise ValidationError({
                "code": "Employment type code already exists."
            })

        try:
            with transaction.atomic():
                serializer.save()

        except IntegrityError:
            raise ValidationError({
                "detail": "Unable to update employment type due to a database constraint."
            })

class EmploymentTypeStatusView(generics.GenericAPIView):

    serializer_class = EmploymentTypeSerializer

    permission_classes = [
        IsAuthenticated,
        EmployeeMasterDataPermission,
    ]

    lookup_url_kwarg = "employment_type_id"

    def get_queryset(self):

        return EmploymentType.objects.filter(
            company_id=self.company_membership.company_id
        )

    def patch(self, request, *args, **kwargs):

        employment_type = self.get_object()

        is_active = request.data.get("is_active")

        if not isinstance(is_active, bool):
            raise ValidationError({
                "is_active": "A valid boolean value is required."
            })

        if not is_active:

            has_active_employees = Employee.objects.filter(
                company_id=self.company_membership.company_id,
                employment_type=employment_type,
                employment_status__in=[
                    Employee.EmploymentStatus.ACTIVE,
                    Employee.EmploymentStatus.PROBATION,
                    Employee.EmploymentStatus.NOTICE_PERIOD,
                ]
            ).exists()

            if has_active_employees:
                raise ValidationError({
                    "is_active": (
                        "Cannot deactivate this employment type "
                        "because it is assigned to active employees."
                    )
                })

        employment_type.is_active = is_active

        employment_type.save(
            update_fields=["is_active", "updated_at"]
        )

        action = "activated" if is_active else "deactivated"

        return Response(
            {
                "message": f"Employment type {action} successfully.",
                "is_active": employment_type.is_active,
            },
            status=status.HTTP_200_OK
        )