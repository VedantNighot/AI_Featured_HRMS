from rest_framework import serializers
from .models import Company, CompanyMembership


class CompanySerializer(serializers.ModelSerializer):

    class Meta:
        model = Company
        fields = [
            "id",
            "name",
            "logo",
            "email",
            "phone",
            "address",
            "is_active",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "is_active",
            "created_at",
            "updated_at",
        ]

    def validate_logo(self, value):
        if not value:
            return value

        # Maximum file size: 2 MB
        if value.size > 2 * 1024 * 1024:
            raise serializers.ValidationError(
                "Logo size must not exceed 2 MB."
            )

        # Allowed image formats
        allowed_formats = ["JPEG", "PNG", "WEBP"]

        if value.image.format not in allowed_formats:
            raise serializers.ValidationError(
                "Only JPG, JPEG, PNG and WEBP images are allowed."
            )

        return value


class CompanyMembershipSerializer(serializers.ModelSerializer):
    role_display = serializers.CharField(
        source="get_role_display",
        read_only=True
    )

    class Meta:
        model = CompanyMembership

        fields = [
            "id",
            "company",
            "user",
            "role",
            "role_display",
            "is_active",
            "joined_at",
        ]

        read_only_fields = [
            "id", 
            "role_display",
            "joined_at"
        ]