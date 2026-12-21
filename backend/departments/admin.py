from django.contrib import admin
from .models import Department

# Register your models here.
@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "code",
        "company",
        "is_active",
        "created_at"
    )

    list_filter = ("is_active", "company")

    search_fields = ("name", "code", "company__name")

    readonly_fields = ("id", "created_at", "updated_at")

    ordering = ("name",)

    list_per_page = 25