from rest_framework import serializers
from .models import Company, CompanyMembership

class CompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = [
            "id",
            "name",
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
        
class CompanyMembershipSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompanyMembership

        fields = [
            "id",
            "company",
            "user",
            "is_active",
            "joined_at",
        ]
        read_only_fields = ["id","joined_at"]