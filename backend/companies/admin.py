from django.contrib import admin
from .models import Company, CompanyMembership

# Register your models here.
admin.site.register(Company)
admin.site.register(CompanyMembership)