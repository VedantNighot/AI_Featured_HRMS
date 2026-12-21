from rest_framework import serializers
from .models import Department


class DepartmentSerializer(serializers.ModelSerializer):

    company_name = serializers.CharField(
        source="company.name",
        read_only=True
    )

    class Meta:
        model = Department

        fields = [
            "id",
            "company",
            "company_name",
            "name",
            "code",
            "description",
            "is_active",
            "created_at",
            "updated_at"
        ]

        read_only_fields = [
            "id",
            "company",
            "company_name",
            "is_active",
            "created_at",
            "updated_at"
        ]

    def validate_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Department name is required."
            )

        return value

    def validate_code(self, value):
        value = value.strip().upper()

        if not value:
            raise serializers.ValidationError(
                "Department code is required."
            )

        return value