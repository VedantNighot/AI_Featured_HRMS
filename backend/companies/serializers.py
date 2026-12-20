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

    company_name = serializers.CharField(
        source="company.name",
        read_only=True
    )

    username = serializers.CharField(
        source="user.username",
        read_only=True
    )

    user_email = serializers.EmailField(
        source="user.email",
        read_only=True
    )

    role_display = serializers.CharField(
        source="get_role_display",
        read_only=True
    )
    def validate(self, attrs):

        # Validate new membership creation
        if self.instance is None:
            company = attrs.get("company")
            user = attrs.get("user")

            if company and not company.is_active:
                raise serializers.ValidationError({
                    "company": "Cannot assign users to an inactive company."
                })

            if user and not user.is_active:
                raise serializers.ValidationError({
                    "user": "Cannot assign an inactive user."
                })

            if user and user.is_superuser:
                raise serializers.ValidationError({
                    "user": "Super Admin does not require company membership."
                })

        # Validate membership reactivation
        if self.instance and attrs.get("is_active") is True:

            if not self.instance.company.is_active:
                raise serializers.ValidationError({
                    "company": "Cannot activate membership for an inactive company."
                })

            if not self.instance.user.is_active:
                raise serializers.ValidationError({
                    "user": "Cannot activate membership for an inactive user."
                })

        return attrs

    class Meta:
        model = CompanyMembership

        fields = [
            "id",
            "company",
            "company_name",
            "user",
            "username",
            "user_email",
            "role",
            "role_display",
            "is_active",
            "joined_at"
        ]

        read_only_fields = [
            "id",
            "company_name",
            "username",
            "user_email",
            "role_display",
            "joined_at"
        ]