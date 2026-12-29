import re

from django.utils import timezone
from rest_framework import serializers

from .models import (
    Designation,
    EmploymentType,
    Employee,
    EmployeeAddress,
    EmergencyContact,
    EmployeeDocument,
    EmployeeBankDetail,
    EmployeeHistory,
)

from PIL import Image


class DesignationSerializer(serializers.ModelSerializer):

    company_name = serializers.CharField(
        source="company.name",
        read_only=True
    )

    class Meta:
        model = Designation

        fields = [
            "id",
            "company",
            "company_name",
            "name",
            "code",
            "description",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "company",
            "company_name",
            "is_active",
            "created_at",
            "updated_at",
        ]

    def validate_name(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Designation name is required."
            )

        return value

    def validate_code(self, value):

        value = value.strip().upper()

        if not value:
            raise serializers.ValidationError(
                "Designation code is required."
            )

        return value


class EmploymentTypeSerializer(serializers.ModelSerializer):

    company_name = serializers.CharField(
        source="company.name",
        read_only=True
    )

    class Meta:
        model = EmploymentType

        fields = [
            "id",
            "company",
            "company_name",
            "name",
            "code",
            "description",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "company",
            "company_name",
            "is_active",
            "created_at",
            "updated_at",
        ]

    def validate_name(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Employment type name is required."
            )

        return value

    def validate_code(self, value):

        value = value.strip().upper()

        if not value:
            raise serializers.ValidationError(
                "Employment type code is required."
            )

        return value


class EmployeeSerializer(serializers.ModelSerializer):

    full_name = serializers.CharField(read_only=True)

    company_name = serializers.CharField(
        source="company.name",
        read_only=True
    )

    department_name = serializers.CharField(
        source="department.name",
        read_only=True
    )

    designation_name = serializers.CharField(
        source="designation.name",
        read_only=True
    )

    employment_type_name = serializers.CharField(
        source="employment_type.name",
        read_only=True
    )

    reporting_manager_name = serializers.CharField(
        source="reporting_manager.full_name",
        read_only=True,
        default=None
    )

    employment_status_display = serializers.CharField(
        source="get_employment_status_display",
        read_only=True
    )

    class Meta:
        model = Employee

        fields = [
            "id",
            "company",
            "company_name",
            "user",
            "employee_code",
            "first_name",
            "middle_name",
            "last_name",
            "full_name",
            "personal_email",
            "work_email",
            "phone",
            "date_of_birth",
            "gender",
            "profile_photo",
            "department",
            "department_name",
            "designation",
            "designation_name",
            "employment_type",
            "employment_type_name",
            "reporting_manager",
            "reporting_manager_name",
            "joining_date",
            "confirmation_date",
            "exit_date",
            "employment_status",
            "employment_status_display",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "company",
            "user",
            "profile_photo",
            "employment_status",
            "exit_date",
            "created_at",
            "updated_at",
        ]

    def __init__(self, *args, **kwargs):

        super().__init__(*args, **kwargs)

        company = self.context.get("company")

        relationship_fields = [
            "department",
            "designation",
            "employment_type",
            "reporting_manager",
        ]

        for field_name in relationship_fields:

            field = self.fields[field_name]

            if company is None:
                field.queryset = field.queryset.none()
            else:
                field.queryset = field.queryset.filter(
                    company_id=company.id
                )

    def validate_employee_code(self, value):

        value = value.strip().upper()

        if not value:
            raise serializers.ValidationError(
                "Employee code is required."
            )

        company = self.context.get("company")

        if company is None:
            raise serializers.ValidationError(
                "Company context is required."
            )

        queryset = Employee.objects.filter(
            company_id=company.id,
            employee_code__iexact=value
        )

        if self.instance:
            queryset = queryset.exclude(id=self.instance.id)

        if queryset.exists():
            raise serializers.ValidationError(
                "Employee code already exists in this company."
            )

        return value

    def validate_first_name(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "First name is required."
            )

        return value

    def validate(self, attrs):

        company = self.context.get("company")

        if company is None:
            raise serializers.ValidationError(
                "Company context is required."
            )

        if self.instance and self.instance.company_id != company.id:
            raise serializers.ValidationError(
                "Invalid employee company."
            )

        errors = {}

        relationship_fields = [
            "department",
            "designation",
            "employment_type",
            "reporting_manager",
        ]

        for field in relationship_fields:

            related_object = attrs.get(
                field,
                getattr(self.instance, field, None)
            )

            if related_object is None:
                continue

            if related_object.company_id != company.id:

                errors[field] = (
                    "Selected record does not belong "
                    "to this company."
                )

            elif field != "reporting_manager":

                if field in attrs and not related_object.is_active:
                    errors[field] = (
                        "Selected record is inactive."
                    )

        today = timezone.localdate()

        date_of_birth = attrs.get(
            "date_of_birth",
            getattr(self.instance, "date_of_birth", None)
        )

        joining_date = attrs.get(
            "joining_date",
            getattr(self.instance, "joining_date", None)
        )

        confirmation_date = attrs.get(
            "confirmation_date",
            getattr(self.instance, "confirmation_date", None)
        )

        exit_date = getattr(self.instance, "exit_date", None)

        if date_of_birth and date_of_birth > today:
            errors["date_of_birth"] = (
                "Date of birth cannot be in the future."
            )

        if date_of_birth and joining_date:
            if joining_date <= date_of_birth:
                errors["joining_date"] = (
                    "Joining date must be after date of birth."
                )

        if confirmation_date and joining_date:
            if confirmation_date < joining_date:
                errors["confirmation_date"] = (
                    "Confirmation date cannot be before joining date."
                )

        if exit_date and joining_date:
            if exit_date < joining_date:
                errors["joining_date"] = (
                    "Joining date cannot be after exit date."
                )

        if exit_date and confirmation_date:
            if confirmation_date > exit_date:
                errors["confirmation_date"] = (
                    "Confirmation date cannot be after exit date."
                )

        if errors:
            raise serializers.ValidationError(errors)

        return attrs

    def validate_reporting_manager(self, value):

        if value is None:
            return value

        company = self.context.get("company")

        if company is None or value.company_id != company.id:
            raise serializers.ValidationError(
                "Invalid reporting manager."
            )

        if value.employment_status not in [
            Employee.EmploymentStatus.ACTIVE,
            Employee.EmploymentStatus.PROBATION,
            Employee.EmploymentStatus.NOTICE_PERIOD,
        ]:
            raise serializers.ValidationError(
                "Selected reporting manager is inactive."
            )

        visited = set()
        current_manager = value

        while current_manager is not None:

            if current_manager.company_id != company.id:
                raise serializers.ValidationError(
                    "Invalid reporting hierarchy."
                )

            if self.instance and current_manager.id == self.instance.id:
                raise serializers.ValidationError(
                    "Circular reporting hierarchy is not allowed."
                )

            if current_manager.id in visited:
                raise serializers.ValidationError(
                    "Invalid reporting hierarchy detected."
                )

            visited.add(current_manager.id)

            current_manager = current_manager.reporting_manager

        return value


class EmployeeAddressSerializer(serializers.ModelSerializer):

    address_type_display = serializers.CharField(
        source="get_address_type_display",
        read_only=True
    )

    class Meta:
        model = EmployeeAddress

        fields = [
            "id",
            "employee",
            "address_type",
            "address_type_display",
            "address_line_1",
            "address_line_2",
            "landmark",
            "city",
            "district",
            "state",
            "postal_code",
            "country",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "employee",
            "created_at",
            "updated_at",
        ]

    def validate_postal_code(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Postal code is required."
            )

        return value


class EmergencyContactSerializer(serializers.ModelSerializer):

    class Meta:
        model = EmergencyContact

        fields = [
            "id",
            "employee",
            "name",
            "relationship",
            "phone",
            "alternate_phone",
            "email",
            "address",
            "is_primary",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "employee",
            "created_at",
            "updated_at",
        ]

    def validate_phone(self, value):

        value = value.strip()

        digits = "".join(
            char for char in value if char.isdigit()
        )

        if not 7 <= len(digits) <= 15:
            raise serializers.ValidationError(
                "Enter a valid phone number."
            )

        if any(
            char not in "0123456789+()- "
            for char in value
        ):
            raise serializers.ValidationError(
                "Phone number contains invalid characters."
            )

        return value

    def validate_alternate_phone(self, value):

        if not value.strip():
            return ""

        return self.validate_phone(value)


class EmployeeDocumentSerializer(serializers.ModelSerializer):

    verification_status_display = serializers.CharField(
        source="get_verification_status_display",
        read_only=True
    )

    class Meta:
        model = EmployeeDocument

        fields = [
            "id",
            "employee",
            "document_type",
            "document_name",
            "document_file",
            "issue_date",
            "expiry_date",
            "verification_status",
            "verification_status_display",
            "verified_by",
            "verified_at",
            "remarks",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "employee",
            "verification_status",
            "verified_by",
            "verified_at",
            "created_at",
            "updated_at",
        ]

        extra_kwargs = {
            "document_file": {"write_only": True}
        }

    def validate_document_file(self, value):

        allowed_extensions = (".pdf", ".jpg", ".jpeg", ".png")
        filename = value.name.lower()

        if not filename.endswith(allowed_extensions):
            raise serializers.ValidationError(
                "Only PDF, JPG, JPEG and PNG files are allowed."
            )

        if value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError(
                "File size cannot exceed 5 MB."
            )

        try:
            if filename.endswith(".pdf"):
                if value.read(5) != b"%PDF-":
                    raise ValueError("Invalid PDF header.")
            else:
                with Image.open(value) as image:
                    expected_format = (
                        "PNG" if filename.endswith(".png")
                        else "JPEG"
                    )

                    if image.format != expected_format:
                        raise ValueError("Invalid image format.")

                    image.verify()

        except Exception:
            raise serializers.ValidationError(
                "Invalid or corrupted document file."
            )

        finally:
            value.seek(0)

        return value

    def validate(self, attrs):

        issue_date = attrs.get(
            "issue_date",
            getattr(self.instance, "issue_date", None)
        )

        expiry_date = attrs.get(
            "expiry_date",
            getattr(self.instance, "expiry_date", None)
        )

        if issue_date and expiry_date:
            if expiry_date < issue_date:
                raise serializers.ValidationError({
                    "expiry_date": (
                        "Expiry date cannot be before issue date."
                    )
                })

        return attrs


class EmployeeBankDetailSerializer(serializers.ModelSerializer):

    masked_account_number = serializers.CharField(
        read_only=True
    )

    account_type_display = serializers.CharField(
        source="get_account_type_display",
        read_only=True
    )

    class Meta:
        model = EmployeeBankDetail

        fields = [
            "id",
            "employee",
            "account_holder_name",
            "bank_name",
            "branch_name",
            "account_number",
            "masked_account_number",
            "ifsc_code",
            "account_type",
            "account_type_display",
            "is_verified",
            "verified_by",
            "verified_at",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "employee",
            "is_verified",
            "verified_by",
            "verified_at",
            "created_at",
            "updated_at",
        ]

        extra_kwargs = {
            "account_number": {"write_only": True}
        }

    def validate_account_number(self, value):

        value = value.strip()

        if not re.fullmatch(r"[0-9]{9,18}", value):
            raise serializers.ValidationError(
                "Enter a valid bank account number."
            )

        return value

    def validate_ifsc_code(self, value):

        value = value.strip().upper()

        if not re.fullmatch(r"[A-Z]{4}0[A-Z0-9]{6}", value):
            raise serializers.ValidationError(
                "Enter a valid IFSC code."
            )

        return value


class EmployeeHistorySerializer(serializers.ModelSerializer):

    change_type_display = serializers.CharField(
        source="get_change_type_display",
        read_only=True
    )

    changed_by_username = serializers.CharField(
        source="changed_by.username",
        read_only=True,
        default=None
    )

    class Meta:
        model = EmployeeHistory

        fields = [
            "id",
            "employee",
            "change_type",
            "change_type_display",
            "previous_data",
            "new_data",
            "effective_date",
            "remarks",
            "changed_by",
            "changed_by_username",
            "created_at",
        ]

        read_only_fields = fields

class EmployeeBasicSerializer(serializers.ModelSerializer):

    full_name = serializers.CharField(read_only=True)

    department_name = serializers.CharField(
        source="department.name",
        read_only=True
    )

    designation_name = serializers.CharField(
        source="designation.name",
        read_only=True
    )

    employment_type_name = serializers.CharField(
        source="employment_type.name",
        read_only=True
    )

    class Meta:
        model = Employee

        fields = [
            "id",
            "employee_code",
            "first_name",
            "middle_name",
            "last_name",
            "full_name",
            "work_email",
            "department_name",
            "designation_name",
            "employment_type_name",
            "joining_date",
            "employment_status",
        ]

        read_only_fields = fields
