import uuid
from django.db import models
from companies.models import Company
from django.conf import settings
from departments.models import Department
from .storage import PrivateDocumentStorage
from .fields import EncryptedAccountNumberField

class Designation(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    company = models.ForeignKey(
        Company,
        on_delete=models.PROTECT,
        related_name="designations"
    )

    name = models.CharField(max_length=150)

    code = models.CharField(max_length=30)

    description = models.TextField(blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

        constraints = [
            models.UniqueConstraint(
                fields=["company", "name"],
                name="unique_designation_name_per_company"
            ),
            models.UniqueConstraint(
                fields=["company", "code"],
                name="unique_designation_code_per_company"
            )
        ]

    def __str__(self):
        return f"{self.name} - {self.company.name}"

class EmploymentType(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    company = models.ForeignKey(
        Company,
        on_delete=models.PROTECT,
        related_name="employment_types"
    )

    name = models.CharField(max_length=100)

    code = models.CharField(max_length=30)

    description = models.TextField(blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["name"]

        constraints = [
            models.UniqueConstraint(
                fields=["company", "name"],
                name="unique_employment_type_name_per_company"
            ),
            models.UniqueConstraint(
                fields=["company", "code"],
                name="unique_employment_type_code_per_company"
            )
        ]

    def __str__(self):
        return f"{self.name} - {self.company.name}"

class Employee(models.Model):

    class Gender(models.TextChoices):
        MALE = "male", "Male"
        FEMALE = "female", "Female"
        OTHER = "other", "Other"
        NOT_DISCLOSED = "not_disclosed", "Prefer not to say"

    class EmploymentStatus(models.TextChoices):
        ACTIVE = "active", "Active"
        PROBATION = "probation", "Probation"
        NOTICE_PERIOD = "notice_period", "Notice Period"
        RESIGNED = "resigned", "Resigned"
        TERMINATED = "terminated", "Terminated"
        INACTIVE = "inactive", "Inactive"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    company = models.ForeignKey(
        Company,
        on_delete=models.PROTECT,
        related_name="employees"
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="employee_profiles"
    )

    employee_code = models.CharField(max_length=50)

    first_name = models.CharField(max_length=100)
    middle_name = models.CharField(max_length=100, blank=True)
    last_name = models.CharField(max_length=100, blank=True)

    personal_email = models.EmailField(blank=True)
    work_email = models.EmailField(blank=True)

    phone = models.CharField(max_length=20, blank=True)

    date_of_birth = models.DateField(null=True, blank=True)

    gender = models.CharField(
        max_length=20,
        choices=Gender.choices,
        blank=True
    )

    profile_photo = models.ImageField(
        upload_to="employees/profile_photos/",
        null=True,
        blank=True
    )

    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        related_name="employees"
    )

    designation = models.ForeignKey(
        Designation,
        on_delete=models.PROTECT,
        related_name="employees"
    )

    employment_type = models.ForeignKey(
        EmploymentType,
        on_delete=models.PROTECT,
        related_name="employees"
    )

    reporting_manager = models.ForeignKey(
        "self",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="direct_reports"
    )

    joining_date = models.DateField()

    confirmation_date = models.DateField(
        null=True,
        blank=True
    )

    exit_date = models.DateField(
        null=True,
        blank=True
    )

    employment_status = models.CharField(
        max_length=20,
        choices=EmploymentStatus.choices,
        default=EmploymentStatus.ACTIVE
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["first_name", "last_name"]

        constraints = [
            models.UniqueConstraint(
                fields=["company", "employee_code"],
                name="unique_employee_code_per_company"
            ),
            models.UniqueConstraint(
                fields=["company", "user"],
                name="unique_employee_user_per_company"
            )
        ]

    @property
    def full_name(self):
        return " ".join(
            part for part in [
                self.first_name,
                self.middle_name,
                self.last_name
            ] if part
        )

    def __str__(self):
        return f"{self.employee_code} - {self.full_name}"

class EmployeeAddress(models.Model):

    class AddressType(models.TextChoices):
        CURRENT = "current", "Current Address"
        PERMANENT = "permanent", "Permanent Address"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    employee = models.ForeignKey(
        Employee,
        on_delete=models.CASCADE,
        related_name="addresses"
    )

    address_type = models.CharField(
        max_length=20,
        choices=AddressType.choices
    )

    address_line_1 = models.CharField(max_length=255)

    address_line_2 = models.CharField(
        max_length=255,
        blank=True
    )

    landmark = models.CharField(max_length=150, blank=True)

    city = models.CharField(max_length=100)

    district = models.CharField(max_length=100, blank=True)

    state = models.CharField(max_length=100)

    postal_code = models.CharField(max_length=15)

    country = models.CharField(
        max_length=100,
        default="India"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["employee", "address_type"],
                name="unique_address_type_per_employee"
            )
        ]

    def __str__(self):
        return f"{self.employee.full_name} - {self.get_address_type_display()}"

class EmergencyContact(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    employee = models.ForeignKey(
        Employee,
        on_delete=models.CASCADE,
        related_name="emergency_contacts"
    )

    name = models.CharField(max_length=150)

    relationship = models.CharField(max_length=50)

    phone = models.CharField(max_length=20)

    alternate_phone = models.CharField(
        max_length=20,
        blank=True
    )

    email = models.EmailField(blank=True)

    address = models.TextField(blank=True)

    is_primary = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_primary", "name"]

    def __str__(self):
        return f"{self.name} - {self.employee.full_name}"

class EmployeeDocument(models.Model):

    class VerificationStatus(models.TextChoices):
        PENDING = "pending", "Pending"
        VERIFIED = "verified", "Verified"
        REJECTED = "rejected", "Rejected"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    employee = models.ForeignKey(
        Employee,
        on_delete=models.CASCADE,
        related_name="documents"
    )

    document_type = models.CharField(max_length=100)

    document_name = models.CharField(max_length=150)

    document_file = models.FileField(
    upload_to="employees/documents/",
    storage=PrivateDocumentStorage()
)

    issue_date = models.DateField(null=True, blank=True)

    expiry_date = models.DateField(null=True, blank=True)

    verification_status = models.CharField(
        max_length=20,
        choices=VerificationStatus.choices,
        default=VerificationStatus.PENDING
    )

    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="verified_employee_documents"
    )

    verified_at = models.DateTimeField(null=True, blank=True)

    remarks = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.employee.employee_code} - {self.document_name}"

class EmployeeBankDetail(models.Model):

    class AccountType(models.TextChoices):
        SAVINGS = "savings", "Savings"
        CURRENT = "current", "Current"
        SALARY = "salary", "Salary"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    employee = models.OneToOneField(
        Employee,
        on_delete=models.CASCADE,
        related_name="bank_detail"
    )

    account_holder_name = models.CharField(max_length=150)

    bank_name = models.CharField(max_length=150)

    branch_name = models.CharField(max_length=150, blank=True)

    account_number = EncryptedAccountNumberField(max_length=18)

    ifsc_code = models.CharField(max_length=11)

    account_type = models.CharField(
        max_length=20,
        choices=AccountType.choices,
        default=AccountType.SAVINGS
    )

    is_verified = models.BooleanField(default=False)

    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="verified_employee_bank_details"
    )

    verified_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    @property
    def masked_account_number(self):
        return "*" * max(
            0, len(self.account_number) - 4
        ) + self.account_number[-4:]

    def __str__(self):
        return f"{self.employee.employee_code} - {self.bank_name}"

class EmployeeHistory(models.Model):

    class ChangeType(models.TextChoices):
        JOINING = "joining", "Joining"
        PROMOTION = "promotion", "Promotion"
        TRANSFER = "transfer", "Department Transfer"
        DESIGNATION = "designation", "Designation Change"
        EMPLOYMENT_TYPE = "employment_type", "Employment Type Change"
        MANAGER = "manager", "Reporting Manager Change"
        STATUS = "status", "Employment Status Change"
        SALARY = "salary", "Salary Revision"
        CONFIRMATION = "confirmation", "Confirmation"
        EXIT = "exit", "Employee Exit"
        OTHER = "other", "Other"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    employee = models.ForeignKey(
        Employee,
        on_delete=models.PROTECT,
        related_name="employment_history"
    )

    change_type = models.CharField(
        max_length=30,
        choices=ChangeType.choices
    )

    previous_data = models.JSONField(default=dict, blank=True)

    new_data = models.JSONField(default=dict, blank=True)

    effective_date = models.DateField()

    remarks = models.TextField(blank=True)

    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="employee_history_changes"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-effective_date", "-created_at"]

    def __str__(self):
        return (
            f"{self.employee.employee_code} - "
            f"{self.get_change_type_display()}"
        )