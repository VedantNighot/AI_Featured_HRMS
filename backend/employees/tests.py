from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status

from companies.models import Company, CompanyMembership
from .models import Designation, EmploymentType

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