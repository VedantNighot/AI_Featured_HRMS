from django.test import (
    TestCase, 
    override_settings,
)

from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status
from django.db import connection
from cryptography.fernet import Fernet

from companies.models import Company, CompanyMembership
from .models import Designation, EmploymentType
from datetime import date, timedelta

from django.utils import timezone

from departments.models import Department

from employees.models import (
    Designation,
    EmploymentType,
    Employee,
    EmployeeHistory,
    EmployeeAddress,
    EmergencyContact,
    EmployeeBankDetail,
)
from tempfile import TemporaryDirectory
from django.core.files.storage import FileSystemStorage
from django.core.files.uploadedfile import SimpleUploadedFile
from employees.models import EmployeeDocument
from django.conf import settings

User = get_user_model()

# Create your tests here.
class DesignationAPITestCase(APITestCase):

    def setUp(self):

        self.company = Company.objects.create(
            name="Test Company",
            email="company@example.com"
        )

        self.other_company = Company.objects.create(
            name="Other Company",
            email="other@example.com"
        )

        self.admin = User.objects.create_user(
            username="test_admin",
            email="admin@example.com",
            password="TestPassword123!"
        )

        CompanyMembership.objects.create(
            company=self.company,
            user=self.admin,
            role="company_admin",
            is_active=True
        )

        self.designation = Designation.objects.create(
            company=self.company,
            name="Software Engineer",
            code="SE"
        )

        self.list_url = (
            f"/api/v1/companies/{self.company.id}/designations/"
        )

        self.detail_url = (
            f"{self.list_url}{self.designation.id}/"
        )

        self.status_url = f"{self.detail_url}status/"

        self.client.force_authenticate(user=self.admin)
    
    def test_list_designations(self):

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["code"], "SE")

    def test_create_designation(self):

        data = {
            "name": "Technical Lead",
            "code": "TL",
            "description": "Technical leadership"
        }

        response = self.client.post(
            self.list_url, data, format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertTrue(
            Designation.objects.filter(
                company=self.company,
                code="TL"
            ).exists()
        )

    def test_retrieve_designation(self):

        response = self.client.get(self.detail_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["id"],
            str(self.designation.id)
        )

    def test_update_designation(self):

        response = self.client.patch(
            self.detail_url,
            {"name": "Senior Software Engineer"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.designation.refresh_from_db()

        self.assertEqual(
            self.designation.name,
            "Senior Software Engineer"
        )

    def test_duplicate_designation_name(self):

        data = {
            "name": "Software Engineer",
            "code": "SE2"
        }

        response = self.client.post(
            self.list_url, data, format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("name", response.data)

    def test_duplicate_designation_code(self):

        data = {
            "name": "Technical Lead",
            "code": "SE"
        }

        response = self.client.post(
            self.list_url, data, format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("code", response.data)

    def test_case_insensitive_duplicate_name(self):

        data = {
            "name": "software engineer",
            "code": "SE3"
        }

        response = self.client.post(
            self.list_url, data, format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("name", response.data)

    def test_deactivate_designation(self):

        response = self.client.patch(
            self.status_url,
            {"is_active": False},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.designation.refresh_from_db()
        self.assertFalse(self.designation.is_active)

    def test_activate_designation(self):

        self.designation.is_active = False
        self.designation.save()

        response = self.client.patch(
            self.status_url,
            {"is_active": True},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.designation.refresh_from_db()
        self.assertTrue(self.designation.is_active)

    def test_invalid_designation_status(self):

        response = self.client.patch(
            self.status_url,
            {"is_active": "false"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.designation.refresh_from_db()
        self.assertTrue(self.designation.is_active)

    def create_manager(self):

        manager = User.objects.create_user(
            username="test_manager",
            email="manager@example.com",
            password="TestPassword123!"
        )

        CompanyMembership.objects.create(
            company=self.company,
            user=manager,
            role="manager",
            is_active=True
        )

        self.client.force_authenticate(user=manager)

    def test_manager_can_view_designations(self):

        self.create_manager()

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_manager_cannot_create_designation(self):

        self.create_manager()

        response = self.client.post(
            self.list_url,
            {"name": "Technical Lead", "code": "TL"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_manager_cannot_update_designation(self):

        self.create_manager()

        response = self.client.patch(
            self.detail_url,
            {"name": "Unauthorized Update"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

        self.designation.refresh_from_db()
        self.assertEqual(
            self.designation.name, "Software Engineer"
        )

    def test_manager_cannot_change_status(self):

        self.create_manager()

        response = self.client.patch(
            self.status_url,
            {"is_active": False},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

        self.designation.refresh_from_db()
        self.assertTrue(self.designation.is_active)

    def test_employee_cannot_view_designations(self):

        employee = User.objects.create_user(
            username="test_employee",
            email="employee@example.com",
            password="TestPassword123!"
        )

        CompanyMembership.objects.create(
            company=self.company,
            user=employee,
            role="employee",
            is_active=True
        )

        self.client.force_authenticate(user=employee)

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_superadmin_cannot_access_designations(self):

        superadmin = User.objects.create_superuser(
            username="test_superadmin",
            email="superadmin@example.com",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=superadmin)

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_unauthenticated_access_denied(self):

        self.client.force_authenticate(user=None)

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_hr_manager_can_create_designation(self):

        hr = User.objects.create_user(
            username="test_hr",
            email="hr@example.com",
            password="TestPassword123!"
        )

        CompanyMembership.objects.create(
            company=self.company,
            user=hr,
            role="hr_manager",
            is_active=True
        )

        self.client.force_authenticate(user=hr)

        response = self.client.post(
            self.list_url,
            {"name": "HR Executive", "code": "HRE"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )
    def test_unauthorized_company_access(self):

        url = (
            f"/api/v1/companies/"
            f"{self.other_company.id}/designations/"
        )

        response = self.client.get(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_cross_company_designation_retrieve(self):

        designation = Designation.objects.create(
            company=self.other_company,
            name="Technical Lead",
            code="TL"
        )

        url = f"{self.list_url}{designation.id}/"

        response = self.client.get(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_cross_company_designation_update(self):

        designation = Designation.objects.create(
            company=self.other_company,
            name="Technical Lead",
            code="TL"
        )

        url = f"{self.list_url}{designation.id}/"

        response = self.client.patch(
            url,
            {"name": "Unauthorized Update"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

        designation.refresh_from_db()
        self.assertEqual(designation.name, "Technical Lead")

    def test_cross_company_status_update(self):

        designation = Designation.objects.create(
            company=self.other_company,
            name="Technical Lead",
            code="TL"
        )

        url = f"{self.list_url}{designation.id}/status/"

        response = self.client.patch(
            url,
            {"is_active": False},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

        designation.refresh_from_db()
        self.assertTrue(designation.is_active)

    def test_same_designation_allowed_in_different_company(self):

        Designation.objects.create(
            company=self.other_company,
            name="Technical Lead",
            code="TL"
        )

        response = self.client.post(
            self.list_url,
            {
                "name": "Technical Lead",
                "code": "TL"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertTrue(
            Designation.objects.filter(
                company=self.company,
                code="TL"
            ).exists()
        )

    def test_designation_list_tenant_isolation(self):

        other_designation = Designation.objects.create(
            company=self.other_company,
            name="Technical Lead",
            code="TL"
        )

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        designation_ids = [
            item["id"] for item in response.data
        ]

        self.assertIn(
            str(self.designation.id),
            designation_ids
        )

        self.assertNotIn(
            str(other_designation.id),
            designation_ids
        )

        self.assertEqual(len(response.data), 1)

    def test_inactive_membership_access_denied(self):

        membership = CompanyMembership.objects.get(
            company=self.company,
            user=self.admin
        )

        membership.is_active = False
        membership.save()

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_inactive_company_access_denied(self):

        self.company.is_active = False
        self.company.save()

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )
class EmploymentTypeAPITestCase(APITestCase):

    def setUp(self):

        self.company = Company.objects.create(
            name="Test Company",
            email="company@example.com"
        )

        self.other_company = Company.objects.create(
            name="Other Company",
            email="other@example.com"
        )

        self.admin = User.objects.create_user(
            username="test_admin",
            email="admin@example.com",
            password="TestPassword123!"
        )

        CompanyMembership.objects.create(
            company=self.company,
            user=self.admin,
            role="company_admin",
            is_active=True
        )

        self.employment_type = EmploymentType.objects.create(
            company=self.company,
            name="Permanent",
            code="PERM"
        )

        self.list_url = (
            f"/api/v1/companies/{self.company.id}/employment-types/"
        )

        self.detail_url = (
            f"{self.list_url}{self.employment_type.id}/"
        )

        self.status_url = f"{self.detail_url}status/"

        self.client.force_authenticate(user=self.admin)
    
    def test_list_employment_types(self):

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)


    def test_create_employment_type(self):

        response = self.client.post(
            self.list_url,
            {
                "name": "Contractual",
                "code": "CONT",
                "description": "Contract employees"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.assertTrue(
            EmploymentType.objects.filter(
                company=self.company,
                code="CONT"
            ).exists()
        )


    def test_retrieve_employment_type(self):

        response = self.client.get(self.detail_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.assertEqual(response.data["name"], "Permanent")


    def test_update_employment_type(self):

        response = self.client.patch(
            self.detail_url,
            {"name": "Permanent Full-Time"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.employment_type.refresh_from_db()

        self.assertEqual(
            self.employment_type.name,
            "Permanent Full-Time"
        )
    def test_duplicate_employment_type_name(self):

        response = self.client.post(
            self.list_url,
            {
                "name": "Permanent",
                "code": "PERM02"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )


    def test_duplicate_employment_type_code(self):

        response = self.client.post(
            self.list_url,
            {
                "name": "Temporary",
                "code": "PERM"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )


    def test_case_insensitive_duplicate_name(self):

        response = self.client.post(
            self.list_url,
            {
                "name": "permanent",
                "code": "PERM03"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_deactivate_employment_type(self):

        response = self.client.patch(
            self.status_url,
            {"is_active": False},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.employment_type.refresh_from_db()

        self.assertFalse(self.employment_type.is_active)


    def test_activate_employment_type(self):

        self.employment_type.is_active = False
        self.employment_type.save(update_fields=["is_active"])

        response = self.client.patch(
            self.status_url,
            {"is_active": True},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.employment_type.refresh_from_db()

        self.assertTrue(self.employment_type.is_active)


    def test_invalid_employment_type_status(self):

        response = self.client.patch(
            self.status_url,
            {"is_active": "false"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.employment_type.refresh_from_db()

        self.assertTrue(self.employment_type.is_active)

    def create_manager(self):

        manager = User.objects.create_user(
            username="test_manager",
            email="manager@example.com",
            password="TestPassword123!"
        )

        CompanyMembership.objects.create(
            company=self.company,
            user=manager,
            role="manager",
            is_active=True
        )

        self.client.force_authenticate(user=manager)


    def test_manager_can_view_employment_types(self):

        self.create_manager()

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)


    def test_manager_cannot_create_employment_type(self):

        self.create_manager()

        response = self.client.post(
            self.list_url,
            {"name": "Temporary", "code": "TEMP"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


    def test_manager_cannot_update_employment_type(self):

        self.create_manager()

        response = self.client.patch(
            self.detail_url,
            {"name": "Unauthorized Update"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


    def test_manager_cannot_change_employment_type_status(self):

        self.create_manager()

        response = self.client.patch(
            self.status_url,
            {"is_active": False},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_employee_cannot_view_employment_types(self):

        employee = User.objects.create_user(
            username="test_employee",
            email="employee@example.com",
            password="TestPassword123!"
        )

        CompanyMembership.objects.create(
            company=self.company,
            user=employee,
            role="employee",
            is_active=True
        )

        self.client.force_authenticate(user=employee)

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


    def test_superadmin_cannot_access_employment_types(self):

        superadmin = User.objects.create_superuser(
            username="test_superadmin",
            email="superadmin@example.com",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=superadmin)

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


    def test_unauthenticated_access(self):

        self.client.force_authenticate(user=None)

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_hr_manager_can_create_employment_type(self):

        hr_manager = User.objects.create_user(
            username="test_hr_manager",
            email="hr@example.com",
            password="TestPassword123!"
        )

        CompanyMembership.objects.create(
            company=self.company,
            user=hr_manager,
            role="hr_manager",
            is_active=True
        )

        self.client.force_authenticate(user=hr_manager)

        response = self.client.post(
            self.list_url,
            {
                "name": "Internship",
                "code": "INTERN"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertTrue(
            EmploymentType.objects.filter(
                company=self.company,
                code="INTERN"
            ).exists()
        )

    def test_unauthorized_company_access(self):

        url = (
            f"/api/v1/companies/{self.other_company.id}/employment-types/"
        )

        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


    def test_cross_company_retrieve_restriction(self):

        other_type = EmploymentType.objects.create(
            company=self.other_company,
            name="Temporary",
            code="TEMP"
        )

        url = f"{self.list_url}{other_type.id}/"

        response = self.client.get(url)

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


    def test_cross_company_update_restriction(self):

        other_type = EmploymentType.objects.create(
            company=self.other_company,
            name="Temporary",
            code="TEMP"
        )

        url = f"{self.list_url}{other_type.id}/"

        response = self.client.patch(
            url,
            {"name": "Unauthorized Update"},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

        other_type.refresh_from_db()

        self.assertEqual(other_type.name, "Temporary")


    def test_cross_company_status_restriction(self):

        other_type = EmploymentType.objects.create(
            company=self.other_company,
            name="Temporary",
            code="TEMP"
        )

        url = f"{self.list_url}{other_type.id}/status/"

        response = self.client.patch(
            url,
            {"is_active": False},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

        other_type.refresh_from_db()

        self.assertTrue(other_type.is_active)

    def test_same_employment_type_across_companies(self):

        EmploymentType.objects.create(
            company=self.other_company,
            name="Contractual",
            code="CONT"
        )

        response = self.client.post(
            self.list_url,
            {
                "name": "Contractual",
                "code": "CONT"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)


    def test_company_wise_list_isolation(self):

        EmploymentType.objects.create(
            company=self.other_company,
            name="Temporary",
            code="TEMP"
        )

        response = self.client.get(self.list_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        records = response.data

        if isinstance(records, dict):
            records = records["results"]

        self.assertEqual(len(records), 1)

        self.assertEqual(
            str(records[0]["company"]),
            str(self.company.id)
        )
    def test_inactive_membership_restriction(self):

        CompanyMembership.objects.filter(
            company=self.company,
            user=self.admin
        ).update(is_active=False)

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_inactive_company_restriction(self):

        self.company.is_active = False

        self.company.save(update_fields=["is_active"])

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

class EmployeeAPITestCase(APITestCase):

    def setUp(self):
        User = get_user_model()

        self.company = Company.objects.create(
            name="Employee Test Company",
            email="company@example.com"
        )

        self.other_company = Company.objects.create(
            name="Other Test Company",
            email="other@example.com"
        )

        self.admin = User.objects.create_user(
            username="employee_admin",
            email="admin@example.com",
            password="TestPassword123!"
        )

        self.membership = CompanyMembership.objects.create(
            company=self.company,
            user=self.admin,
            role="company_admin",
            is_active=True
        )

        self.department = Department.objects.create(
            company=self.company,
            name="Information Technology",
            code="IT"
        )

        self.designation = Designation.objects.create(
            company=self.company,
            name="Software Engineer",
            code="SE"
        )

        self.employment_type = EmploymentType.objects.create(
            company=self.company,
            name="Permanent",
            code="PERM"
        )

        self.employee = Employee.objects.create(
            company=self.company,
            employee_code="EMP001",
            first_name="Rahul",
            last_name="Sharma",
            personal_email="rahul@example.com",
            phone="9876543210",
            department=self.department,
            designation=self.designation,
            employment_type=self.employment_type,
            joining_date=date(2026, 1, 1)
        )

        self.list_url = (
            f"/api/v1/companies/{self.company.id}/employees/"
        )

        self.detail_url = (
            f"{self.list_url}{self.employee.id}/"
        )

        self.status_url = f"{self.detail_url}status/"

        self.payload = {
            "employee_code": "EMP002",
            "first_name": "Amit",
            "last_name": "Patil",
            "department": str(self.department.id),
            "designation": str(self.designation.id),
            "employment_type": str(self.employment_type.id),
            "joining_date": "2026-01-01"
        }

        self.client.force_authenticate(user=self.admin)

    def create_role_user(self, username, role):
        user = get_user_model().objects.create_user(
            username=username,
            email=f"{username}@example.com",
            password="TestPassword123!"
        )

        CompanyMembership.objects.create(
            company=self.company,
            user=user,
            role=role,
            is_active=True
        )

        return user

    def test_employee_list(self):
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

    def test_employee_create(self):
        response = self.client.post(
            self.list_url, self.payload, format="json"
        )
        self.assertEqual(response.status_code, 201)
        self.assertTrue(
            Employee.objects.filter(
                company=self.company,
                employee_code="EMP002"
            ).exists()
        )

    def test_employee_detail(self):
        response = self.client.get(self.detail_url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["employee_code"], "EMP001")

    def test_employee_update(self):
        response = self.client.patch(
            self.detail_url,
            {"first_name": "Updated Rahul"},
            format="json"
        )
        self.assertEqual(response.status_code, 200)
        self.employee.refresh_from_db()
        self.assertEqual(self.employee.first_name, "Updated Rahul")

    def test_duplicate_employee_code(self):
        payload = {**self.payload, "employee_code": "EMP001"}
        response = self.client.post(
            self.list_url, payload, format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_case_insensitive_duplicate_code(self):
        payload = {**self.payload, "employee_code": "emp001"}
        response = self.client.post(
            self.list_url, payload, format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_future_date_of_birth(self):
        payload = {
            **self.payload,
            "date_of_birth": str(
                timezone.localdate() + timedelta(days=1)
            )
        }
        response = self.client.post(
            self.list_url, payload, format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_joining_before_birth(self):
        payload = {
            **self.payload,
            "date_of_birth": "2026-02-01"
        }
        response = self.client.post(
            self.list_url, payload, format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_invalid_confirmation_date(self):
        response = self.client.patch(
            self.detail_url,
            {"confirmation_date": "2025-01-01"},
            format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_self_reporting_manager(self):
        response = self.client.patch(
            self.detail_url,
            {"reporting_manager": str(self.employee.id)},
            format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_cross_company_department(self):
        department = Department.objects.create(
            company=self.other_company,
            name="Finance",
            code="FIN"
        )

        payload = {
            **self.payload,
            "department": str(department.id)
        }

        response = self.client.post(
            self.list_url, payload, format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_status_update(self):
        response = self.client.patch(
            self.status_url,
            {"employment_status": "probation"},
            format="json"
        )
        self.assertEqual(response.status_code, 200)
        self.employee.refresh_from_db()
        self.assertEqual(
            self.employee.employment_status, "probation"
        )

    def test_invalid_status(self):
        response = self.client.patch(
            self.status_url,
            {"employment_status": "invalid"},
            format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_status_history(self):
        response = self.client.patch(
            self.status_url,
            {"employment_status": "probation"},
            format="json"
        )
        self.assertEqual(response.status_code, 200)

        history = EmployeeHistory.objects.get(
            employee=self.employee,
            change_type="status"
        )

        self.assertEqual(
            history.previous_data["employment_status"], "active"
        )
        self.assertEqual(
            history.new_data["employment_status"], "probation"
        )
        self.assertEqual(history.changed_by, self.admin)

    def test_status_idempotency(self):
        response = self.client.patch(
            self.status_url,
            {"employment_status": "active"},
            format="json"
        )
        self.assertEqual(response.status_code, 200)

        self.assertFalse(
            EmployeeHistory.objects.filter(
                employee=self.employee,
                change_type="status"
            ).exists()
        )

    def test_joining_history(self):
        response = self.client.post(
            self.list_url, self.payload, format="json"
        )
        self.assertEqual(response.status_code, 201)

        self.assertTrue(
            EmployeeHistory.objects.filter(
                employee_id=response.data["id"],
                change_type="joining"
            ).exists()
        )

    def test_unauthenticated_access(self):
        self.client.force_authenticate(user=None)
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, 401)

    def test_unauthorized_company(self):
        url = (
            f"/api/v1/companies/{self.other_company.id}/employees/"
        )
        response = self.client.get(url)
        self.assertEqual(response.status_code, 403)

    def test_inactive_membership(self):
        self.membership.is_active = False
        self.membership.save()

        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, 403)

    def test_inactive_company(self):
        self.company.is_active = False
        self.company.save()

        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, 403)

    def test_hr_manager_create(self):
        user = self.create_role_user("test_hr", "hr_manager")
        self.client.force_authenticate(user=user)

        response = self.client.post(
            self.list_url, self.payload, format="json"
        )
        self.assertEqual(response.status_code, 201)

    def test_manager_create_denied(self):
        user = self.create_role_user("test_manager", "manager")
        self.client.force_authenticate(user=user)

        response = self.client.post(
            self.list_url, self.payload, format="json"
        )
        self.assertEqual(response.status_code, 403)

    def test_manager_update_denied(self):
        user = self.create_role_user("test_manager", "manager")
        self.client.force_authenticate(user=user)

        response = self.client.patch(
            self.detail_url,
            {"first_name": "Updated"},
            format="json"
        )
        self.assertEqual(response.status_code, 403)

    def test_employee_own_profile(self):
        user = self.create_role_user("test_employee", "employee")

        self.employee.user = user
        self.employee.save()

        self.client.force_authenticate(user=user)

        response = self.client.get(self.detail_url)

        self.assertEqual(response.status_code, 200)
        self.assertNotIn("personal_email", response.data)
        self.assertNotIn("phone", response.data)
        self.assertNotIn("date_of_birth", response.data)

    def test_employee_other_profile_denied(self):
        user = self.create_role_user("test_employee", "employee")
        self.client.force_authenticate(user=user)

        response = self.client.get(self.detail_url)
        self.assertEqual(response.status_code, 404)

    def test_employee_self_update_denied(self):
        user = self.create_role_user("test_employee", "employee")

        self.employee.user = user
        self.employee.save()

        self.client.force_authenticate(user=user)

        response = self.client.patch(
            self.detail_url,
            {"first_name": "Updated"},
            format="json"
        )
        self.assertEqual(response.status_code, 403)

    def test_employee_status_update_denied(self):
        user = self.create_role_user("test_employee", "employee")
        self.client.force_authenticate(user=user)

        response = self.client.patch(
            self.status_url,
            {"employment_status": "inactive"},
            format="json"
        )
        self.assertEqual(response.status_code, 403)

    def test_employee_delete_denied(self):
        user = self.create_role_user("test_employee", "employee")

        self.employee.user = user
        self.employee.save()

        self.client.force_authenticate(user=user)

        response = self.client.delete(self.detail_url)
        self.assertEqual(response.status_code, 403)

    def test_superadmin_access_denied(self):
        user = get_user_model().objects.create_superuser(
            username="platform_test_admin",
            email="platform@example.com",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=user)

        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, 403)


class EmployeeAddressAPITestCase(APITestCase):

    def setUp(self):
        User = get_user_model()

        self.company = Company.objects.create(
            name="Address Test Company",
            email="addresscompany@example.com"
        )

        self.admin = User.objects.create_user(
            username="address_admin",
            email="addressadmin@example.com",
            password="TestPassword123!"
        )

        self.membership = CompanyMembership.objects.create(
            company=self.company,
            user=self.admin,
            role="company_admin",
            is_active=True
        )

        self.department = Department.objects.create(
            company=self.company,
            name="IT",
            code="IT"
        )

        self.designation = Designation.objects.create(
            company=self.company,
            name="Software Engineer",
            code="SE"
        )

        self.employment_type = EmploymentType.objects.create(
            company=self.company,
            name="Permanent",
            code="PERM"
        )

        self.employee = Employee.objects.create(
            company=self.company,
            employee_code="EMP001",
            first_name="Rahul",
            department=self.department,
            designation=self.designation,
            employment_type=self.employment_type,
            joining_date=date(2026, 1, 1)
        )

        self.address = EmployeeAddress.objects.create(
            employee=self.employee,
            address_type="current",
            address_line_1="Test Address",
            city="Pune",
            state="Maharashtra",
            postal_code="411001",
            country="India"
        )

        self.list_url = (
            f"/api/v1/companies/{self.company.id}/"
            f"employees/{self.employee.id}/addresses/"
        )

        self.detail_url = (
            f"{self.list_url}{self.address.id}/"
        )

        self.payload = {
            "address_type": "permanent",
            "address_line_1": "Permanent Test Address",
            "city": "Nagpur",
            "state": "Maharashtra",
            "postal_code": "440015",
            "country": "India"
        }

        self.client.force_authenticate(user=self.admin)

    def test_address_list(self):
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)

    def test_address_create(self):
        response = self.client.post(
            self.list_url, self.payload, format="json"
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(
            EmployeeAddress.objects.filter(
                employee=self.employee
            ).count(), 2
        )

    def test_address_detail(self):
        response = self.client.get(self.detail_url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["city"], "Pune")

    def test_address_update(self):
        response = self.client.patch(
            self.detail_url,
            {"city": "Mumbai"},
            format="json"
        )
        self.assertEqual(response.status_code, 200)
        self.address.refresh_from_db()
        self.assertEqual(self.address.city, "Mumbai")

    def test_duplicate_address_type(self):
        payload = {
            **self.payload,
            "address_type": "current"
        }

        response = self.client.post(
            self.list_url, payload, format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_duplicate_address_type_update(self):
        response = self.client.post(
            self.list_url, self.payload, format="json"
        )
        self.assertEqual(response.status_code, 201)

        response = self.client.patch(
            self.detail_url,
            {"address_type": "permanent"},
            format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_invalid_address_type(self):
        payload = {
            **self.payload,
            "address_type": "invalid"
        }

        response = self.client.post(
            self.list_url, payload, format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_empty_postal_code(self):
        response = self.client.patch(
            self.detail_url,
            {"postal_code": ""},
            format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_hr_manager_access(self):
        self.membership.role = "hr_manager"
        self.membership.save()

        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, 200)

        response = self.client.post(
            self.list_url, self.payload, format="json"
        )
        self.assertEqual(response.status_code, 201)

    def test_manager_access_denied(self):
        self.membership.role = "manager"
        self.membership.save()

        self.assertEqual(
            self.client.get(self.list_url).status_code, 403
        )

        self.assertEqual(
            self.client.get(self.detail_url).status_code, 403
        )

    def test_employee_access_denied(self):
        self.membership.role = "employee"
        self.membership.save()

        self.employee.user = self.admin
        self.employee.save()

        self.assertEqual(
            self.client.get(self.list_url).status_code, 403
        )

        self.assertEqual(
            self.client.patch(
                self.detail_url,
                {"city": "Mumbai"},
                format="json"
            ).status_code, 403
        )

    def test_unauthenticated_access(self):
        self.client.force_authenticate(user=None)
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, 401)

    def test_inactive_membership(self):
        self.membership.is_active = False
        self.membership.save()

        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, 403)

    def test_inactive_company(self):
        self.company.is_active = False
        self.company.save()

        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, 403)

    def test_unauthorized_company(self):
        company = Company.objects.create(
            name="Unauthorized Company",
            email="unauthorized@example.com"
        )

        url = (
            f"/api/v1/companies/{company.id}/"
            f"employees/{self.employee.id}/addresses/"
        )

        response = self.client.get(url)
        self.assertEqual(response.status_code, 403)

    def test_cross_company_address_access(self):
        company = Company.objects.create(
            name="Other Address Company",
            email="otheraddress@example.com"
        )

        CompanyMembership.objects.create(
            company=company,
            user=self.admin,
            role="company_admin",
            is_active=True
        )

        url = (
            f"/api/v1/companies/{company.id}/"
            f"employees/{self.employee.id}/addresses/"
        )

        self.assertEqual(
            self.client.get(url).status_code, 404
        )

        self.assertEqual(
            self.client.get(
                f"{url}{self.address.id}/"
            ).status_code, 404
        )

        self.assertEqual(
            self.client.patch(
                f"{url}{self.address.id}/",
                {"city": "Mumbai"},
                format="json"
            ).status_code, 404
        )

    def test_wrong_employee_address_access(self):
        employee = Employee.objects.create(
            company=self.company,
            employee_code="EMP002",
            first_name="Amit",
            department=self.department,
            designation=self.designation,
            employment_type=self.employment_type,
            joining_date=date(2026, 1, 1)
        )

        url = (
            f"/api/v1/companies/{self.company.id}/"
            f"employees/{employee.id}/addresses/"
            f"{self.address.id}/"
        )

        response = self.client.get(url)
        self.assertEqual(response.status_code, 404)

    def test_address_delete_not_allowed(self):
        response = self.client.delete(self.detail_url)
        self.assertEqual(response.status_code, 405)

        self.assertTrue(
            EmployeeAddress.objects.filter(
                pk=self.address.pk
            ).exists()
        )

    def test_superadmin_access_denied(self):
        user = get_user_model().objects.create_superuser(
            username="address_superadmin",
            email="addresssuperadmin@example.com",
            password="TestPassword123!"
        )

        self.client.force_authenticate(user=user)

        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, 403)

class EmergencyContactAPITestCase(EmployeeAPITestCase):

    def setUp(self):
        super().setUp()

        self.contact_url = (
            f"/api/v1/companies/{self.company.id}/"
            f"employees/{self.employee.id}/emergency-contacts/"
        )

        self.contact = EmergencyContact.objects.create(
            employee=self.employee,
            name="Rajesh Sharma",
            relationship="Father",
            phone="9876543210",
            is_primary=True
        )

        self.contact_detail_url = (
            f"{self.contact_url}{self.contact.id}/"
        )

        self.contact_payload = {
            "name": "Sunita Sharma",
            "relationship": "Mother",
            "phone": "9876543212",
            "is_primary": True
        }

    def test_emergency_contact_list(self):
        response = self.client.get(self.contact_url)
        self.assertEqual(response.status_code, 200)

    def test_emergency_contact_create(self):
        response = self.client.post(
            self.contact_url,
            self.contact_payload,
            format="json"
        )
        self.assertEqual(response.status_code, 201)

    def test_primary_contact_switch(self):
        response = self.client.post(
            self.contact_url,
            self.contact_payload,
            format="json"
        )
        self.assertEqual(response.status_code, 201)

        self.contact.refresh_from_db()
        self.assertFalse(self.contact.is_primary)

        self.assertEqual(
            EmergencyContact.objects.filter(
                employee=self.employee,
                is_primary=True
            ).count(),
            1
        )

    def test_emergency_contact_detail(self):
        response = self.client.get(self.contact_detail_url)
        self.assertEqual(response.status_code, 200)

    def test_emergency_contact_update(self):
        response = self.client.patch(
            self.contact_detail_url,
            {"phone": "9876543215"},
            format="json"
        )
        self.assertEqual(response.status_code, 200)

        self.contact.refresh_from_db()
        self.assertEqual(self.contact.phone, "9876543215")

    def test_invalid_phone(self):
        payload = self.contact_payload.copy()
        payload["phone"] = "123"

        response = self.client.post(
            self.contact_url,
            payload,
            format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_manager_access_denied(self):
        manager = self.create_role_user(
            "contact_manager", "manager"
        )
        self.client.force_authenticate(user=manager)

        response = self.client.get(self.contact_url)
        self.assertEqual(response.status_code, 403)

    def test_unauthenticated_access(self):
        self.client.force_authenticate(user=None)

        response = self.client.get(self.contact_url)
        self.assertEqual(response.status_code, 401)

    def test_delete_not_allowed(self):
        response = self.client.delete(
            self.contact_detail_url
        )
        self.assertEqual(response.status_code, 405)

class EmployeeDocumentAPITestCase(APITestCase):

    def setUp(self):
        EmployeeAPITestCase.setUp(self)

        self.temp_dir = TemporaryDirectory()
        self.addCleanup(self.temp_dir.cleanup)

        field = EmployeeDocument._meta.get_field("document_file")
        original_storage = field.storage

        field.storage = FileSystemStorage(
            location=self.temp_dir.name
        )

        self.addCleanup(
            setattr, field, "storage", original_storage
        )

        self.document_url = (
            f"/api/v1/companies/{self.company.id}/"
            f"employees/{self.employee.id}/documents/"
        )

        self.document = EmployeeDocument.objects.create(
            employee=self.employee,
            document_type="Identity Proof",
            document_name="Test Document",
            document_file=self.make_pdf()
        )

        self.detail_url = (
            f"{self.document_url}{self.document.id}/"
        )

        self.download_url = f"{self.detail_url}download/"
        self.verify_url = f"{self.detail_url}verify/"

    def make_pdf(self, name="test.pdf"):
        return SimpleUploadedFile(
            name,
            b"%PDF-1.4\nDummy test content\n%%EOF",
            content_type="application/pdf"
        )

    def test_document_list(self):
        response = self.client.get(self.document_url)
        self.assertEqual(response.status_code, 200)

    def test_document_detail(self):
        response = self.client.get(self.detail_url)
        self.assertEqual(response.status_code, 200)
        self.assertNotIn("document_file", response.data)

    def test_document_upload(self):
        response = self.client.post(
            self.document_url,
            {
                "document_type": "Identity Proof",
                "document_name": "New Document",
                "document_file": self.make_pdf("new.pdf")
            },
            format="multipart"
        )
        self.assertEqual(response.status_code, 201)

    def test_document_download(self):
        response = self.client.get(self.download_url)

        self.assertEqual(response.status_code, 200)

        self.assertIn(
            "attachment",
            response["Content-Disposition"]
        )

        content = b"".join(response.streaming_content)

        self.assertTrue(content.startswith(b"%PDF-"))

    def test_document_verification(self):
        response = self.client.patch(
            self.verify_url,
            {"verification_status": "verified"},
            format="json"
        )

        self.assertEqual(response.status_code, 200)

        self.document.refresh_from_db()
        self.assertEqual(
            self.document.verification_status, "verified"
        )
        self.assertIsNotNone(self.document.verified_by)
        self.assertIsNotNone(self.document.verified_at)

    def test_invalid_verification_status(self):
        response = self.client.patch(
            self.verify_url,
            {"verification_status": "approved"},
            format="json"
        )
        self.assertEqual(response.status_code, 400)

    def test_unauthenticated_download(self):
        self.client.force_authenticate(user=None)

        response = self.client.get(self.download_url)
        self.assertEqual(response.status_code, 401)

    def test_document_replacement(self):
        old_name = self.document.document_file.name
        storage = self.document.document_file.storage

        with self.captureOnCommitCallbacks(execute=True):
            response = self.client.patch(
                self.detail_url,
                {
                    "document_file": self.make_pdf("replacement.pdf")
                },
                format="multipart"
            )

        self.assertEqual(response.status_code, 200)

        self.document.refresh_from_db()

        self.assertFalse(storage.exists(old_name))
        self.assertTrue(
            storage.exists(self.document.document_file.name)
        )

    def test_invalid_file_extension(self):
        response = self.client.post(
            self.document_url,
            {
                "document_type": "Identity Proof",
                "document_name": "Invalid Document",
                "document_file": self.make_pdf("invalid.exe")
            },
            format="multipart"
        )

        self.assertEqual(response.status_code, 400)

    def test_invalid_pdf_content(self):
        response = self.client.post(
            self.document_url,
            {
                "document_type": "Identity Proof",
                "document_name": "Invalid PDF",
                "document_file": SimpleUploadedFile(
                    "invalid.pdf",
                    b"Invalid PDF content",
                    content_type="application/pdf"
                )
            },
            format="multipart"
        )

        self.assertEqual(response.status_code, 400)

    def test_verification_reset_after_update(self):
        self.client.patch(
            self.verify_url,
            {"verification_status": "verified"},
            format="json"
        )

        response = self.client.patch(
            self.detail_url,
            {"document_name": "Updated Document"},
            format="multipart"
        )

        self.assertEqual(response.status_code, 200)

        self.document.refresh_from_db()

        self.assertEqual(
            self.document.verification_status, "pending"
        )
        self.assertIsNone(self.document.verified_by)
        self.assertIsNone(self.document.verified_at)

    def test_document_delete_not_allowed(self):
        response = self.client.delete(self.detail_url)
        self.assertEqual(response.status_code, 405)

    def test_manager_cannot_access_documents(self):
        manager = EmployeeAPITestCase.create_role_user(
            self, "document_manager", "manager"
        )

        self.client.force_authenticate(user=manager)

        response = self.client.get(self.document_url)
        self.assertEqual(response.status_code, 403)

        response = self.client.get(self.download_url)
        self.assertEqual(response.status_code, 403)

    def test_employee_cannot_access_documents(self):
        employee_user = EmployeeAPITestCase.create_role_user(
            self, "document_employee", "employee"
        )

        self.client.force_authenticate(user=employee_user)

        response = self.client.get(self.document_url)
        self.assertEqual(response.status_code, 403)

    def test_cross_company_document_access(self):
        url = self.detail_url.replace(
            str(self.company.id),
            str(self.other_company.id),
            1
        )

        response = self.client.get(url)
        self.assertEqual(response.status_code, 403)

    def test_manager_cannot_verify_document(self):
        manager = EmployeeAPITestCase.create_role_user(
            self, "verification_manager", "manager"
        )

        self.client.force_authenticate(user=manager)

        response = self.client.patch(
            self.verify_url,
            {"verification_status": "verified"},
            format="json"
        )

        self.assertEqual(response.status_code, 403)

@override_settings(
    BANK_ACCOUNT_ENCRYPTION_KEY=Fernet.generate_key().decode()
)
class EmployeeBankDetailAPITestCase(APITestCase):

    def setUp(self):
        EmployeeAPITestCase.setUp(self)

        self.bank_url = (
            f"/api/v1/companies/{self.company.id}/"
            f"employees/{self.employee.id}/bank-details/"
        )

        self.payload = {
            "account_holder_name": "Test Employee",
            "bank_name": "Test Bank",
            "branch_name": "Pune",
            "account_number": "123456789012",
            "ifsc_code": "SBIN0001234",
            "account_type": "savings"
        }

        self.bank = EmployeeBankDetail.objects.create(
            employee=self.employee,
            **self.payload
        )

        self.detail_url = f"{self.bank_url}{self.bank.id}/"
        self.verify_url = f"{self.detail_url}verify/"

    def test_bank_details_list(self):
        response = self.client.get(self.bank_url)
        self.assertEqual(response.status_code, 200)

    def test_bank_details_detail(self):
        response = self.client.get(self.detail_url)
        self.assertEqual(response.status_code, 200)
        self.assertNotIn("account_number", response.data)
        self.assertEqual(
            response.data["masked_account_number"],
            "********9012"
        )

    def test_bank_details_create(self):
        self.bank.delete()

        response = self.client.post(
            self.bank_url, self.payload, format="json"
        )

        self.assertEqual(response.status_code, 201)
        self.assertNotIn("account_number", response.data)

    def test_duplicate_bank_details(self):
        response = self.client.post(
            self.bank_url, self.payload, format="json"
        )

        self.assertEqual(response.status_code, 400)

    def test_bank_details_update(self):
        response = self.client.patch(
            self.detail_url,
            {"bank_name": "HDFC Bank"},
            format="json"
        )

        self.assertEqual(response.status_code, 200)

        self.bank.refresh_from_db()
        self.assertEqual(self.bank.bank_name, "HDFC Bank")

    def test_account_number_encryption(self):
        with connection.cursor() as cursor:
            cursor.execute(
                "SELECT account_number FROM "
                "employees_employeebankdetail WHERE id = %s",
                [self.bank.id.hex]
            )
            stored_value = cursor.fetchone()[0]

        self.assertNotEqual(stored_value, "123456789012")

        cipher = Fernet(
            settings.BANK_ACCOUNT_ENCRYPTION_KEY
        )

        self.assertEqual(
            cipher.decrypt(stored_value.encode()).decode(),
            "123456789012"
        )

    def test_invalid_account_number(self):
        response = self.client.patch(
            self.detail_url,
            {"account_number": "ABC123"},
            format="json"
        )

        self.assertEqual(response.status_code, 400)

    def test_invalid_ifsc_code(self):
        response = self.client.patch(
            self.detail_url,
            {"ifsc_code": "INVALID"},
            format="json"
        )

        self.assertEqual(response.status_code, 400)

    def test_bank_verification(self):
        response = self.client.patch(
            self.verify_url,
            {"is_verified": True},
            format="json"
        )

        self.assertEqual(response.status_code, 200)

        self.bank.refresh_from_db()

        self.assertTrue(self.bank.is_verified)
        self.assertIsNotNone(self.bank.verified_by)
        self.assertIsNotNone(self.bank.verified_at)

    def test_verification_reset_after_update(self):
        self.client.patch(
            self.verify_url,
            {"is_verified": True},
            format="json"
        )

        response = self.client.patch(
            self.detail_url,
            {"branch_name": "Mumbai"},
            format="json"
        )

        self.assertEqual(response.status_code, 200)

        self.bank.refresh_from_db()

        self.assertFalse(self.bank.is_verified)
        self.assertIsNone(self.bank.verified_by)
        self.assertIsNone(self.bank.verified_at)

    def test_invalid_verification_value(self):
        response = self.client.patch(
            self.verify_url,
            {"is_verified": "true"},
            format="json"
        )

        self.assertEqual(response.status_code, 400)

    def test_manager_cannot_access_bank_details(self):
        manager = EmployeeAPITestCase.create_role_user(
            self, "bank_manager", "manager"
        )

        self.client.force_authenticate(user=manager)

        response = self.client.get(self.bank_url)

        self.assertEqual(response.status_code, 403)

    def test_employee_cannot_access_bank_details(self):
        employee_user = EmployeeAPITestCase.create_role_user(
            self, "bank_employee", "employee"
        )

        self.client.force_authenticate(user=employee_user)

        response = self.client.get(self.bank_url)

        self.assertEqual(response.status_code, 403)

    def test_cross_company_access(self):
        url = self.detail_url.replace(
            str(self.company.id),
            str(self.other_company.id),
            1
        )

        response = self.client.get(url)

        self.assertEqual(response.status_code, 403)

    def test_unauthenticated_access(self):
        self.client.force_authenticate(user=None)

        response = self.client.get(self.bank_url)

        self.assertEqual(response.status_code, 401)

    def test_bank_details_delete_not_allowed(self):
        response = self.client.delete(self.detail_url)

        self.assertEqual(response.status_code, 405)

class EmployeeHistoryAPITestCase(APITestCase):

    def setUp(self):
        EmployeeAPITestCase.setUp(self)

        self.history_url = (
            f"/api/v1/companies/{self.company.id}/"
            f"employees/{self.employee.id}/history/"
        )

        EmployeeHistory.objects.filter(
            employee=self.employee
        ).delete()

        self.joining_history = EmployeeHistory.objects.create(
            employee=self.employee,
            change_type="joining",
            previous_data={},
            new_data={"employment_status": "active"},
            effective_date="2026-01-01",
            changed_by=self.admin
        )

        self.status_history = EmployeeHistory.objects.create(
            employee=self.employee,
            change_type="status",
            previous_data={"employment_status": "active"},
            new_data={"employment_status": "probation"},
            effective_date="2026-02-01",
            changed_by=self.admin
        )

    def test_history_list(self):
        response = self.client.get(self.history_url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 2)

    def test_history_ordering(self):
        response = self.client.get(self.history_url)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.data[0]["id"],
            str(self.status_history.id)
        )

    def test_change_type_filter(self):
        response = self.client.get(
            self.history_url, {"change_type": "status"}
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["change_type"], "status")

    def test_invalid_change_type(self):
        response = self.client.get(
            self.history_url, {"change_type": "invalid"}
        )
        self.assertEqual(response.status_code, 400)

    def test_date_range_filter(self):
        response = self.client.get(
            self.history_url,
            {
                "from_date": "2026-02-01",
                "to_date": "2026-02-01"
            }
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["change_type"], "status")

    def test_date_range_exclusion(self):
        response = self.client.get(
            self.history_url,
            {
                "from_date": "2026-03-01",
                "to_date": "2026-03-31"
            }
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 0)

    def test_invalid_date(self):
        response = self.client.get(
            self.history_url, {"from_date": "2026-13-45"}
        )
        self.assertEqual(response.status_code, 400)

    def test_invalid_date_range(self):
        response = self.client.get(
            self.history_url,
            {
                "from_date": "2026-03-01",
                "to_date": "2026-01-01"
            }
        )
        self.assertEqual(response.status_code, 400)

    def test_combined_filters(self):
        response = self.client.get(
            self.history_url,
            {
                "change_type": "status",
                "from_date": "2026-02-01",
                "to_date": "2026-02-28"
            }
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["change_type"], "status")

    def test_hr_access(self):
        user = EmployeeAPITestCase.create_role_user(
            self, "history_hr", "hr_manager"
        )
        self.client.force_authenticate(user=user)
        response = self.client.get(self.history_url)
        self.assertEqual(response.status_code, 200)

    def test_manager_access_denied(self):
        user = EmployeeAPITestCase.create_role_user(
            self, "history_manager", "manager"
        )
        self.client.force_authenticate(user=user)
        response = self.client.get(self.history_url)
        self.assertEqual(response.status_code, 403)

    def test_employee_access_denied(self):
        user = EmployeeAPITestCase.create_role_user(
            self, "history_employee", "employee"
        )
        self.client.force_authenticate(user=user)
        response = self.client.get(self.history_url)
        self.assertEqual(response.status_code, 403)

    def test_cross_company_access_denied(self):
        url = (
            f"/api/v1/companies/{self.other_company.id}/"
            f"employees/{self.employee.id}/history/"
        )
        response = self.client.get(url)
        self.assertEqual(response.status_code, 403)

    def test_unauthenticated_access(self):
        self.client.force_authenticate(user=None)
        response = self.client.get(self.history_url)
        self.assertEqual(response.status_code, 401)

    def test_manual_creation_not_allowed(self):
        response = self.client.post(
            self.history_url, {}, format="json"
        )
        self.assertEqual(response.status_code, 405)

    def test_manual_update_not_allowed(self):
        response = self.client.patch(
            self.history_url, {}, format="json"
        )
        self.assertEqual(response.status_code, 405)

    def test_manual_delete_not_allowed(self):
        response = self.client.delete(self.history_url)
        self.assertEqual(response.status_code, 405)