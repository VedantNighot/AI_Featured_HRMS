from django.db import IntegrityError, transaction
from rest_framework import generics, serializers
from rest_framework.permissions import IsAuthenticated

from .models import Department
from .serializers import DepartmentSerializer
from .permissions import DepartmentPermission


class DepartmentListCreateView(generics.ListCreateAPIView):

    serializer_class = DepartmentSerializer

    permission_classes = [
        IsAuthenticated,
        DepartmentPermission
    ]

    def get_queryset(self):
        return Department.objects.filter(
            company_id=self.kwargs["company_id"]
        ).select_related("company")

    def perform_create(self, serializer):

        company_id = self.kwargs["company_id"]
        name = serializer.validated_data["name"]
        code = serializer.validated_data["code"]

        departments = self.get_queryset()

        if departments.filter(name__iexact=name).exists():
            raise serializers.ValidationError({
                "name": "Department name already exists."
            })

        if departments.filter(code__iexact=code).exists():
            raise serializers.ValidationError({
                "code": "Department code already exists."
            })

        try:
            with transaction.atomic():
                serializer.save(company_id=company_id)

        except IntegrityError:
            raise serializers.ValidationError({
                "detail": "Department could not be created due to a database constraint."
            })