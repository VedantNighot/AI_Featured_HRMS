import uuid
from django.db import models
from django.conf import settings

class Company(models.Model):
    id=models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )
    logo = models.ImageField(
        upload_to="companies/logos/",
        null=True,
        blank=True
    )
    
    name = models.CharField(max_length = 225)
    email = models.EmailField()
    phone = models.CharField(max_length = 15, blank=True)
    address = models.TextField(blank=True)
    is_active = models.BooleanField(default = True)
    created_at = models.DateTimeField(auto_now_add = True)
    updated_at = models.DateTimeField(auto_now = True)

    def __str__(self):
        return self.name
    
class CompanyMembership(models.Model):

    class Role(models.TextChoices):
        COMPANY_ADMIN = "company_admin", "Company Admin"
        HR_MANAGER = "hr_manager", "HR Manager"
        MANAGER = "manager", "Manager"
        EMPLOYEE = "employee", "Employee"

    company = models.ForeignKey(
        Company,
        on_delete=models.CASCADE,
        related_name="memberships"
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="memberships"
    )

    role = models.CharField(
        max_length=30,
        choices=Role.choices,
        default=Role.EMPLOYEE
    )

    is_active = models.BooleanField(default=True)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["company", "user"],
                name="unique_company_membership"
            )
        ]

    def __str__(self):
        return f"{self.user.username} - {self.company.name}"
