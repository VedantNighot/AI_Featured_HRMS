from django.contrib.auth import get_user_model
from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
User = get_user_model()


class UserManagementSerializer(serializers.ModelSerializer):

    class Meta:
        model = User

        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "is_active",
            "is_superuser",
            "date_joined",
            "last_login"
        ]

        read_only_fields = [
            "id",
            "is_superuser",
            "date_joined",
            "last_login"
        ]

class UserCreateSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password],
        trim_whitespace=False
    )

    class Meta:
        model = User

        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "password",
            "is_active"
        ]

        read_only_fields = [
            "id",
            "is_active",
            "is_superuser",
            "date_joined",
            "last_login"
        ]

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)

class UserResetPasswordSerializer(serializers.Serializer):

    new_password = serializers.CharField(
        write_only=True,
        required=True,
        trim_whitespace=False
    )

    confirm_password = serializers.CharField(
        write_only=True,
        required=True,
        trim_whitespace=False
    )

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError(
                {"confirm_password": "Passwords do not match."}
            )

        validate_password(
            attrs["new_password"],
            user=self.context.get("user")
        )

        return attrs