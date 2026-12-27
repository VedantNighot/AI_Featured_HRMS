from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework import status

from companies.models import Company, CompanyMembership
from departments.models import Department

User = get_user_model()

class DepartmentAPITests(APITestCase):
    def setUp(self):

        self.company_a = Company.objects.create(
            name="Test Company A",
            email="companya@example.com"
        )

        self.company_b = Company.objects.create(
            name="Test Company B",
            email="companyb@example.com"
        )

        self.admin = User.objects.create_user(
            username="department_test_admin",
            email="admin@example.com",
            password="TestPassword@123"
        )

        CompanyMembership.objects.create(
            user=self.admin,
            company=self.company_a,
            role="company_admin",
            is_active=True
        )

        self.department = Department.objects.create(
            company=self.company_a,
            name="Human Resources",
            code="HR"
        )

        self.client.force_authenticate(user=self.admin)

        self.list_url = (
            f"/api/v1/companies/{self.company_a.id}/departments/"
        )

    def test_list_departments(self):
        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["name"], "Human Resources")

    def test_create_department(self):

        data = {
            "name": "Information Technology",
            "code": "IT",
            "description": "Manages IT operations"
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertTrue(
            Department.objects.filter(
                company=self.company_a,
                code="IT"
            ).exists()
        )
    def test_duplicate_department_name(self):

        data = {
            "name": "Human Resources",
            "code": "HR002"
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("name", response.data)

    def test_duplicate_department_code(self):

        data = {
            "name": "New Department",
            "code": "HR"
        }

        response = self.client.post(
            self.list_url,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("code", response.data)

    def test_view_department(self):

        url = f"{self.list_url}{self.department.id}/"

        response = self.client.get(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(response.data["name"], "Human Resources")
        self.assertEqual(response.data["code"], "HR")

    def test_update_department(self):

        url = f"{self.list_url}{self.department.id}/"

        data = {
            "name": "Human Resources Management",
            "description": "Updated department description"
        }

        response = self.client.patch(
            url,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.department.refresh_from_db()

        self.assertEqual(
            self.department.name,
            "Human Resources Management"
        )

        self.assertEqual(
            self.department.description,
            "Updated department description"
        )
    def test_deactivate_department(self):

        url = f"{self.list_url}{self.department.id}/status/"

        response = self.client.patch(
            url,
            {"is_active": False},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.department.refresh_from_db()

        self.assertFalse(self.department.is_active)

    def test_activate_department(self):

        self.department.is_active = False
        self.department.save()

        url = f"{self.list_url}{self.department.id}/status/"

        response = self.client.patch(
            url,
            {"is_active": True},
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.department.refresh_from_db()

        self.assertTrue(self.department.is_active)

    def test_invalid_department_status(self):

        url = f"{self.list_url}{self.department.id}/status/"

        response = self.client.patch(
            url,
            {"is_active": "invalid"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.department.refresh_from_db()

        self.assertTrue(self.department.is_active)

    def test_manager_read_only_access(self):

        membership = CompanyMembership.objects.get(
            user=self.admin,
            company=self.company_a
        )

        membership.role = "manager"
        membership.save()

        detail_url = f"{self.list_url}{self.department.id}/"
        status_url = f"{detail_url}status/"

        self.assertEqual(
            self.client.get(self.list_url).status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            self.client.get(detail_url).status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            self.client.post(
                self.list_url,
                {"name": "Finance", "code": "FIN"},
                format="json"
            ).status_code,
            status.HTTP_403_FORBIDDEN
        )

        self.assertEqual(
            self.client.patch(
                detail_url,
                {"name": "Updated HR"},
                format="json"
            ).status_code,
            status.HTTP_403_FORBIDDEN
        )

        self.assertEqual(
            self.client.patch(
                status_url,
                {"is_active": False},
                format="json"
            ).status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_employee_access_denied(self):

        membership = CompanyMembership.objects.get(
            user=self.admin,
            company=self.company_a
        )

        membership.role = "employee"
        membership.save()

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

    def test_hr_manager_access(self):

        membership = CompanyMembership.objects.get(
            user=self.admin,
            company=self.company_a
        )

        membership.role = "hr_manager"
        membership.save()

        detail_url = f"{self.list_url}{self.department.id}/"

        self.assertEqual(
            self.client.get(self.list_url).status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            self.client.post(
                self.list_url,
                {"name": "Finance", "code": "FIN"},
                format="json"
            ).status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            self.client.patch(
                detail_url,
                {"name": "Updated HR"},
                format="json"
            ).status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            self.client.patch(
                f"{detail_url}status/",
                {"is_active": False},
                format="json"
            ).status_code,
            status.HTTP_200_OK
        )

    def test_inactive_membership_access_denied(self):

        membership = CompanyMembership.objects.get(
            user=self.admin,
            company=self.company_a
        )

        membership.is_active = False
        membership.save()

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_inactive_company_access_denied(self):

        self.company_a.is_active = False
        self.company_a.save()

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_unauthorized_company_access(self):

        url = f"/api/v1/companies/{self.company_b.id}/departments/"

        response = self.client.get(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_cross_company_department_access(self):

        other_department = Department.objects.create(
            company=self.company_b,
            name="Finance",
            code="FIN"
        )

        url = f"{self.list_url}{other_department.id}/"

        response = self.client.get(url)

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_cross_company_department_update(self):

        other_department = Department.objects.create(
            company=self.company_b,
            name="Finance",
            code="FIN"
        )

        url = f"{self.list_url}{other_department.id}/"

        response = self.client.patch(
            url,
            {"name": "Unauthorized Update"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

        other_department.refresh_from_db()

        self.assertEqual(other_department.name, "Finance")

    def test_cross_company_status_update(self):

        other_department = Department.objects.create(
            company=self.company_b,
            name="Finance",
            code="FIN"
        )

        url = f"{self.list_url}{other_department.id}/status/"

        response = self.client.patch(
            url,
            {"is_active": False},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

        other_department.refresh_from_db()

        self.assertTrue(other_department.is_active)

    def test_super_admin_access_denied(self):

        super_admin = User.objects.create_superuser(
            username="platform_test_admin",
            email="platform@example.com",
            password="TestPassword@123"
        )

        self.client.force_authenticate(user=super_admin)

        response = self.client.get(self.list_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_department_uniqueness_per_company(self):

        Department.objects.create(
            company=self.company_b,
            name="Finance",
            code="FIN"
        )

        response = self.client.post(
            self.list_url,
            {
                "name": "Finance",
                "code": "FIN"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            Department.objects.filter(
                name="Finance",
                code="FIN"
            ).count(),
            2
        )
# Create your tests here.
