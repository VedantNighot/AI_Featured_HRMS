from django.shortcuts import get_object_or_404
from django.db import IntegrityError, transaction
from django.utils import timezone
from django.http import FileResponse, Http404
from pathlib import Path
from rest_framework import serializers, generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import (
    Designation,
    Employee,
    EmploymentType,
    EmployeeHistory,
    EmployeeDocument,
    EmployeeBankDetail,
)

from .serializers import (
    DesignationSerializer,
    EmploymentTypeSerializer,
    EmployeeSerializer,
    EmployeeBasicSerializer,
    EmployeeDocumentSerializer,
    EmployeeBankDetailSerializer,
    EmployeeHistorySerializer
)

from .permissions import (
    EmployeeMasterDataPermission,
    EmployeePermission,
)

from employees.models import (
    EmployeeAddress, 
    EmergencyContact,
)

from employees.serializers import (
    EmployeeAddressSerializer,
    EmergencyContactSerializer,
)

from rest_framework.parsers import MultiPartParser, FormParser
from employees.permissions import EmployeeSensitiveDataPermission
from django.utils.dateparse import parse_date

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

class EmployeeListCreateView(generics.ListCreateAPIView):

    permission_classes = [
        IsAuthenticated,
        EmployeePermission,
    ]

    def get_serializer_class(self):

        if self.company_membership.role in [
            "company_admin",
            "hr_manager",
        ]:
            return EmployeeSerializer

        return EmployeeBasicSerializer

    def get_serializer_context(self):

        context = super().get_serializer_context()

        context["company"] = self.company_membership.company

        return context

    def get_queryset(self):

        membership = self.company_membership

        queryset = Employee.objects.filter(
            company_id=membership.company_id
        ).select_related(
            "company",
            "department",
            "designation",
            "employment_type",
            "reporting_manager",
            "user",
        )

        if membership.role == "manager":

            queryset = queryset.filter(
                reporting_manager__user=self.request.user,
                reporting_manager__company_id=membership.company_id
            )

        elif membership.role == "employee":

            queryset = queryset.filter(
                user=self.request.user
            )

        return queryset.order_by("first_name", "last_name")
    
    def perform_create(self, serializer):

        company = self.company_membership.company

        try:
            with transaction.atomic():

                employee = serializer.save(company=company)

                EmployeeHistory.objects.create(
                    employee=employee,
                    change_type="joining",
                    previous_data={},
                    new_data={
                        "employee_code": employee.employee_code,
                        "department_id": str(employee.department_id),
                        "designation_id": str(employee.designation_id),
                        "employment_type_id": str(
                            employee.employment_type_id
                        ),
                        "employment_status": employee.employment_status,
                    },
                    effective_date=employee.joining_date,
                    remarks="Employee record created.",
                    changed_by=self.request.user,
                )

        except IntegrityError:

            raise ValidationError({
                "detail": (
                    "Unable to create employee due to "
                    "a database constraint."
                )
            })

class EmployeeDetailUpdateView(generics.RetrieveUpdateAPIView):

    permission_classes = [
        IsAuthenticated,
        EmployeePermission,
    ]

    lookup_url_kwarg = "employee_id"

    def get_serializer_class(self):

        if self.company_membership.role in [
            "company_admin",
            "hr_manager",
        ]:
            return EmployeeSerializer

        return EmployeeBasicSerializer

    def get_serializer_context(self):

        context = super().get_serializer_context()

        context["company"] = self.company_membership.company

        return context

    def get_queryset(self):

        membership = self.company_membership

        queryset = Employee.objects.filter(
            company_id=membership.company_id
        ).select_related(
            "company",
            "department",
            "designation",
            "employment_type",
            "reporting_manager",
            "user",
        )

        if membership.role == "manager":

            queryset = queryset.filter(
                reporting_manager__user=self.request.user,
                reporting_manager__company_id=membership.company_id
            )

        elif membership.role == "employee":

            queryset = queryset.filter(
                user=self.request.user
            )

        return queryset
    
    def perform_update(self, serializer):

        tracked_fields = {
            "department_id": "transfer",
            "designation_id": "designation",
            "employment_type_id": "employment_type",
            "reporting_manager_id": "manager",
            "confirmation_date": "confirmation",
        }

        try:
            with transaction.atomic():

                employee = serializer.instance

                previous_data = {
                    field: getattr(employee, field)
                    for field in tracked_fields
                }

                employee = serializer.save()

                for field, change_type in tracked_fields.items():

                    old_value = previous_data[field]
                    new_value = getattr(employee, field)

                    if old_value != new_value:

                        EmployeeHistory.objects.create(
                            employee=employee,
                            change_type=change_type,
                            previous_data={
                                field: str(old_value)
                                if old_value is not None else None
                            },
                            new_data={
                                field: str(new_value)
                                if new_value is not None else None
                            },
                            effective_date=timezone.localdate(),
                            remarks="Employee record updated.",
                            changed_by=self.request.user,
                        )

        except IntegrityError:

            raise ValidationError({
                "detail": (
                    "Unable to update employee due to "
                    "a database constraint."
                )
            })

class EmployeeStatusView(generics.GenericAPIView):

    serializer_class = EmployeeSerializer

    permission_classes = [
        IsAuthenticated,
        EmployeePermission,
    ]

    lookup_url_kwarg = "employee_id"

    def get_queryset(self):

        return Employee.objects.filter(
            company_id=self.company_membership.company_id
        )

    def patch(self, request, *args, **kwargs):

        new_status = request.data.get("employment_status")

        if new_status not in Employee.EmploymentStatus.values:
            raise ValidationError({
                "employment_status": "Invalid employment status."
            })

        with transaction.atomic():

            employee = self.get_queryset().select_for_update().get(
                pk=self.get_object().pk
            )

            previous_status = employee.employment_status

            if previous_status == new_status:
                return Response({
                    "message": "Employment status is already set.",
                    "employment_status": new_status,
                })

            employee.employment_status = new_status

            employee.save(
                update_fields=["employment_status", "updated_at"]
            )

            EmployeeHistory.objects.create(
                employee=employee,
                change_type="status",
                previous_data={
                    "employment_status": previous_status
                },
                new_data={
                    "employment_status": new_status
                },
                effective_date=timezone.localdate(),
                remarks="Employment status updated.",
                changed_by=request.user,
            )

        return Response(
            {
                "message": "Employment status updated successfully.",
                "employment_status": employee.employment_status,
            },
            status=status.HTTP_200_OK
        )


class EmployeeAddressListCreateView(generics.ListCreateAPIView):
    serializer_class = EmployeeAddressSerializer
    permission_classes = [
        IsAuthenticated,
        EmployeeSensitiveDataPermission
    ]

    def get_employee(self):
        return get_object_or_404(
            Employee,
            id=self.kwargs["employee_id"],
            company_id=self.company_membership.company_id
        )

    def get_queryset(self):
        return EmployeeAddress.objects.filter(
            employee=self.get_employee()
        ).order_by("address_type")

    def perform_create(self, serializer):
        employee = self.get_employee()

        address_type = serializer.validated_data["address_type"]

        if EmployeeAddress.objects.filter(
            employee=employee,
            address_type=address_type
        ).exists():
            raise ValidationError({
                "address_type": "This address type already exists."
            })

        try:
            with transaction.atomic():
                serializer.save(employee=employee)

        except IntegrityError:
            raise ValidationError({
                "address_type": "Unable to create duplicate address."
            })


class EmployeeAddressDetailUpdateView(
    generics.RetrieveUpdateAPIView
):
    serializer_class = EmployeeAddressSerializer
    permission_classes = [
        IsAuthenticated,
        EmployeeSensitiveDataPermission
    ]

    lookup_url_kwarg = "address_id"

    def get_queryset(self):
        return EmployeeAddress.objects.filter(
            employee_id=self.kwargs["employee_id"],
            employee__company_id=self.company_membership.company_id
        )

    def perform_update(self, serializer):
        address = serializer.instance

        address_type = serializer.validated_data.get(
            "address_type",
            address.address_type
        )

        if EmployeeAddress.objects.filter(
            employee=address.employee,
            address_type=address_type
        ).exclude(pk=address.pk).exists():
            raise ValidationError({
                "address_type": "This address type already exists."
            })

        try:
            with transaction.atomic():
                serializer.save()

        except IntegrityError:
            raise ValidationError({
                "address_type": "Unable to update duplicate address."
            })


class EmergencyContactListCreateView(generics.ListCreateAPIView):

    serializer_class = EmergencyContactSerializer
    permission_classes = [
        IsAuthenticated,
        EmployeeSensitiveDataPermission
    ]

    def get_employee(self):
        return get_object_or_404(
            Employee,
            id=self.kwargs["employee_id"],
            company_id=self.company_membership.company_id
        )

    def get_queryset(self):
        return EmergencyContact.objects.filter(
            employee=self.get_employee()
        ).order_by("-is_primary", "name")

    @transaction.atomic
    def perform_create(self, serializer):

        employee = get_object_or_404(
            Employee.objects.select_for_update(),
            id=self.kwargs["employee_id"],
            company_id=self.company_membership.company_id
        )

        if serializer.validated_data.get("is_primary", False):
            EmergencyContact.objects.filter(
                employee=employee,
                is_primary=True
            ).update(
                is_primary=False,
                updated_at=timezone.now()
            )

        serializer.save(employee=employee)


class EmergencyContactDetailUpdateView(generics.RetrieveUpdateAPIView):

    serializer_class = EmergencyContactSerializer
    permission_classes = [
        IsAuthenticated,
        EmployeeSensitiveDataPermission
    ]

    lookup_url_kwarg = "contact_id"

    def get_queryset(self):
        return EmergencyContact.objects.filter(
            employee_id=self.kwargs["employee_id"],
            employee__company_id=self.company_membership.company_id
        )

    @transaction.atomic
    def perform_update(self, serializer):

        employee = get_object_or_404(
            Employee.objects.select_for_update(),
            id=self.kwargs["employee_id"],
            company_id=self.company_membership.company_id
        )

        contact = get_object_or_404(
            EmergencyContact,
            id=serializer.instance.pk,
            employee=employee
        )

        serializer.instance = contact

        is_primary = serializer.validated_data.get(
            "is_primary",
            contact.is_primary
        )

        if is_primary:
            EmergencyContact.objects.filter(
                employee=employee,
                is_primary=True
            ).exclude(
                pk=contact.pk
            ).update(
                is_primary=False,
                updated_at=timezone.now()
            )

        serializer.save()

class EmployeeDocumentListCreateView(generics.ListCreateAPIView):

    serializer_class = EmployeeDocumentSerializer

    permission_classes = [
        IsAuthenticated,
        EmployeeSensitiveDataPermission
    ]

    parser_classes = [MultiPartParser, FormParser]

    def get_employee(self):

        return get_object_or_404(
            Employee,
            id=self.kwargs["employee_id"],
            company_id=self.company_membership.company_id
        )

    def get_queryset(self):

        return EmployeeDocument.objects.filter(
            employee=self.get_employee()
        ).order_by("-created_at")

    def perform_create(self, serializer):

        serializer.save(
            employee=self.get_employee()
        )

class EmployeeDocumentDownloadView(generics.GenericAPIView):

    permission_classes = [
        IsAuthenticated,
        EmployeeSensitiveDataPermission
    ]

    def get(self, request, *args, **kwargs):

        document = get_object_or_404(
            EmployeeDocument,
            id=self.kwargs["document_id"],
            employee_id=self.kwargs["employee_id"],
            employee__company_id=self.company_membership.company_id
        )

        self.check_object_permissions(request, document)

        if not document.document_file:
            raise Http404("Document file not found.")

        try:
            file = document.document_file.open("rb")
        except FileNotFoundError:
            raise Http404("Document file not found.")

        response = FileResponse(
            file,
            as_attachment=True,
            filename=Path(document.document_file.name).name,
            content_type="application/octet-stream"
        )

        response["Cache-Control"] = "private, no-store"
        response["X-Content-Type-Options"] = "nosniff"

        return response

class EmployeeDocumentDetailUpdateView(
    generics.RetrieveUpdateAPIView
):

    serializer_class = EmployeeDocumentSerializer

    permission_classes = [
        IsAuthenticated,
        EmployeeSensitiveDataPermission
    ]

    parser_classes = [MultiPartParser, FormParser]

    lookup_url_kwarg = "document_id"

    def get_queryset(self):

        return EmployeeDocument.objects.filter(
            employee_id=self.kwargs["employee_id"],
            employee__company_id=self.company_membership.company_id
        )

    @transaction.atomic
    def perform_update(self, serializer):

        serializer.instance = get_object_or_404(
            self.get_queryset().select_for_update(),
            pk=serializer.instance.pk
        )

        old_name = serializer.instance.document_file.name
        storage = serializer.instance.document_file.storage

        document = serializer.save(
            verification_status="pending",
            verified_by=None,
            verified_at=None
        )

        new_name = document.document_file.name

        if old_name and old_name != new_name:
            transaction.on_commit(
                lambda: storage.delete(old_name),
                robust=True
            )

class EmployeeDocumentVerificationView(generics.GenericAPIView):

    permission_classes = [
        IsAuthenticated,
        EmployeeSensitiveDataPermission
    ]

    @transaction.atomic
    def patch(self, request, *args, **kwargs):

        document = get_object_or_404(
            EmployeeDocument.objects.select_for_update(),
            id=self.kwargs["document_id"],
            employee_id=self.kwargs["employee_id"],
            employee__company_id=self.company_membership.company_id
        )

        self.check_object_permissions(request, document)

        status = request.data.get("verification_status")

        if status not in ["pending", "verified", "rejected"]:
            return Response(
                {"detail": "Invalid verification status."},
                status=400
            )

        document.verification_status = status

        if status == "pending":
            document.verified_by = None
            document.verified_at = None
        else:
            document.verified_by = request.user
            document.verified_at = timezone.now()

        document.save(update_fields=[
            "verification_status",
            "verified_by",
            "verified_at",
            "updated_at"
        ])

        return Response(
            EmployeeDocumentSerializer(document).data
        )

class EmployeeBankDetailListCreateView(generics.ListCreateAPIView):
    serializer_class = EmployeeBankDetailSerializer
    permission_classes = [
        IsAuthenticated,
        EmployeeSensitiveDataPermission
    ]

    def get_employee(self):
        return get_object_or_404(
            Employee,
            id=self.kwargs["employee_id"],
            company_id=self.company_membership.company_id
        )

    def get_queryset(self):
        return EmployeeBankDetail.objects.filter(
            employee=self.get_employee()
        )

    @transaction.atomic
    def perform_create(self, serializer):
        employee = get_object_or_404(
            Employee.objects.select_for_update(),
            id=self.kwargs["employee_id"],
            company_id=self.company_membership.company_id
        )

        if EmployeeBankDetail.objects.filter(
            employee=employee
        ).exists():
            raise serializers.ValidationError({
                "detail": "Bank details already exist for this employee."
            })

        serializer.save(employee=employee)

class EmployeeBankDetailUpdateView(generics.RetrieveUpdateAPIView):
    serializer_class = EmployeeBankDetailSerializer
    permission_classes = [
        IsAuthenticated,
        EmployeeSensitiveDataPermission
    ]

    lookup_url_kwarg = "bank_detail_id"

    def get_queryset(self):
        return EmployeeBankDetail.objects.filter(
            employee_id=self.kwargs["employee_id"],
            employee__company_id=self.company_membership.company_id
        )

    @transaction.atomic
    def perform_update(self, serializer):
        serializer.instance = get_object_or_404(
            self.get_queryset().select_for_update(),
            pk=serializer.instance.pk
        )

        serializer.save(
            is_verified=False,
            verified_by=None,
            verified_at=None
        )

class EmployeeBankDetailVerificationView(generics.GenericAPIView):
    serializer_class = EmployeeBankDetailSerializer

    permission_classes = [
        IsAuthenticated,
        EmployeeSensitiveDataPermission
    ]

    @transaction.atomic
    def patch(self, request, *args, **kwargs):

        bank = get_object_or_404(
            EmployeeBankDetail.objects.select_for_update(),
            id=self.kwargs["bank_detail_id"],
            employee_id=self.kwargs["employee_id"],
            employee__company_id=self.company_membership.company_id
        )

        self.check_object_permissions(request, bank)

        is_verified = request.data.get("is_verified")

        if not isinstance(is_verified, bool):
            return Response(
                {"detail": "is_verified must be true or false."},
                status=400
            )

        bank.is_verified = is_verified

        if is_verified:
            bank.verified_by = request.user
            bank.verified_at = timezone.now()
        else:
            bank.verified_by = None
            bank.verified_at = None

        bank.save(update_fields=[
            "is_verified",
            "verified_by",
            "verified_at",
            "updated_at"
        ])

        return Response(self.get_serializer(bank).data)

class EmployeeHistoryListView(generics.ListAPIView):

    serializer_class = EmployeeHistorySerializer

    permission_classes = [
        IsAuthenticated,
        EmployeeSensitiveDataPermission
    ]

    def get_queryset(self):

        employee = get_object_or_404(
            Employee,
            id=self.kwargs["employee_id"],
            company_id=self.company_membership.company_id
        )

        queryset = EmployeeHistory.objects.filter(
            employee=employee
        ).select_related(
            "employee",
            "changed_by"
        )

        # Change type filter
        change_type = self.request.query_params.get("change_type")

        if change_type:
            if change_type not in EmployeeHistory.ChangeType.values:
                raise serializers.ValidationError({
                    "change_type": "Invalid change type."
                })

            queryset = queryset.filter(change_type=change_type)

        # Date range filters
        from_date = self.request.query_params.get("from_date")
        to_date = self.request.query_params.get("to_date")

        def validate_date(value, field):
            try:
                parsed = parse_date(value)
            except ValueError:
                parsed = None

            if parsed is None or parsed.isoformat() != value:
                raise serializers.ValidationError({
                    field: "Use a valid date in YYYY-MM-DD format."
                })

            return parsed

        start = validate_date(
            from_date, "from_date"
        ) if from_date else None

        end = validate_date(
            to_date, "to_date"
        ) if to_date else None

        if start and end and start > end:
            raise serializers.ValidationError({
                "detail": "From date cannot be after to date."
            })

        if start:
            queryset = queryset.filter(
                effective_date__gte=start
            )

        if end:
            queryset = queryset.filter(
                effective_date__lte=end
            )

        return queryset.order_by(
            "-effective_date",
            "-created_at",
            "-id"
        )