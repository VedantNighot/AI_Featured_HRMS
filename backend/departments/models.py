import uuid
from django.db import models
from companies.models import Company


class Department(models.Model):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    company = models.ForeignKey(
        Company,
        on_delete=models.PROTECT,
        related_name="departments"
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
                name="unique_department_name_per_company"
            ),
            models.UniqueConstraint(
                fields=["company", "code"],
                name="unique_department_code_per_company"
            )
        ]

    def __str__(self):
        return f"{self.name} - {self.company.name}"