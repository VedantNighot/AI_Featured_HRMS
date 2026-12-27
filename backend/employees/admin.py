from django.contrib import admin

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


@admin.register(Designation)
class DesignationAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "code",
        "company",
        "is_active",
        "created_at",
    )

    list_filter = ("is_active", "company")

    search_fields = (
        "name",
        "code",
        "company__name",
    )

    readonly_fields = ("id", "created_at", "updated_at")

    ordering = ("name",)

    list_per_page = 25


@admin.register(EmploymentType)
class EmploymentTypeAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "code",
        "company",
        "is_active",
        "created_at",
    )

    list_filter = ("is_active", "company")

    search_fields = (
        "name",
        "code",
        "company__name",
    )

    readonly_fields = ("id", "created_at", "updated_at")

    ordering = ("name",)

    list_per_page = 25

@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):

    list_display = (
        "employee_code",
        "full_name",
        "company",
        "department",
        "designation",
        "employment_type",
        "employment_status",
        "joining_date",
    )

    list_filter = (
        "company",
        "department",
        "designation",
        "employment_type",
        "employment_status",
        "gender",
    )

    search_fields = (
        "employee_code",
        "first_name",
        "middle_name",
        "last_name",
        "personal_email",
        "work_email",
        "phone",
        "company__name",
    )

    readonly_fields = (
        "id",
        "created_at",
        "updated_at",
    )

    list_select_related = (
        "company",
        "department",
        "designation",
        "employment_type",
    )

    ordering = ("first_name", "last_name")

    list_per_page = 25

    date_hierarchy = "joining_date"

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

class ReadOnlyEmployeeAdmin(admin.ModelAdmin):

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(EmployeeAddress)
class EmployeeAddressAdmin(ReadOnlyEmployeeAdmin):

    list_display = (
        "employee",
        "address_type",
        "city",
        "state",
        "country",
    )

    list_filter = ("address_type", "state", "country")

    search_fields = (
        "employee__employee_code",
        "employee__first_name",
        "city",
    )

    list_select_related = ("employee",)

    list_per_page = 25


@admin.register(EmergencyContact)
class EmergencyContactAdmin(ReadOnlyEmployeeAdmin):

    list_display = (
        "employee",
        "name",
        "relationship",
        "is_primary",
    )

    list_filter = ("is_primary", "relationship")

    search_fields = (
        "employee__employee_code",
        "name",
    )

    list_select_related = ("employee",)

    list_per_page = 25


@admin.register(EmployeeHistory)
class EmployeeHistoryAdmin(ReadOnlyEmployeeAdmin):

    list_display = (
        "employee",
        "change_type",
        "effective_date",
        "changed_by",
        "created_at",
    )

    list_filter = ("change_type", "effective_date")

    search_fields = (
        "employee__employee_code",
        "employee__first_name",
        "remarks",
    )

    list_select_related = ("employee", "changed_by")

    list_per_page = 25
@admin.register(EmployeeDocument)
class EmployeeDocumentAdmin(ReadOnlyEmployeeAdmin):

    list_display = (
        "employee",
        "document_type",
        "document_name",
        "verification_status",
        "created_at",
    )

    list_filter = (
        "document_type",
        "verification_status",
    )

    search_fields = (
        "employee__employee_code",
        "document_name",
    )

    exclude = ("document_file",)

    list_select_related = ("employee",)

    list_per_page = 25

    def has_view_permission(self, request, obj=None):
        return request.user.is_active and request.user.is_superuser


@admin.register(EmployeeBankDetail)
class EmployeeBankDetailAdmin(ReadOnlyEmployeeAdmin):

    list_display = (
        "employee",
        "bank_name",
        "masked_account_number",
        "ifsc_code",
        "is_verified",
    )

    list_filter = ("is_verified", "bank_name")

    search_fields = (
        "employee__employee_code",
        "bank_name",
    )

    exclude = ("account_number",)

    readonly_fields = ("masked_account_number",)

    list_select_related = ("employee",)

    list_per_page = 25

    def has_view_permission(self, request, obj=None):
        return request.user.is_active and request.user.is_superuser