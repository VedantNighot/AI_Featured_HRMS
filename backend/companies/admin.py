from django.contrib import admin
from .models import Company, CompanyMembership

admin.site.register(Company)


@admin.register(CompanyMembership)
class CompanyMembershipAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "user",
        "company",
        "is_active",
        "joined_at",
    )

    list_filter = ("is_active", "company")
    search_fields = ("user__username", "company__name")