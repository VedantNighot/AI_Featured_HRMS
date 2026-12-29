from django.urls import path

from .views import (
    DesignationListCreateView,
    DesignationDetailUpdateView,
    DesignationStatusView,
    EmploymentTypeListCreateView,
    EmploymentTypeDetailUpdateView,
    EmploymentTypeStatusView,
    EmployeeListCreateView,
    EmployeeDetailUpdateView,
    EmployeeStatusView,
    EmployeeDocumentListCreateView,
    EmployeeDocumentDownloadView,
    EmployeeDocumentDetailUpdateView,
    EmployeeDocumentVerificationView,
    EmployeeBankDetailListCreateView,
    EmployeeBankDetailUpdateView,
    EmployeeBankDetailVerificationView,
)

from employees.views import (
    EmployeeAddressListCreateView,
    EmployeeAddressDetailUpdateView,
    EmergencyContactListCreateView,
    EmergencyContactDetailUpdateView,
)


urlpatterns = [
    path(
        "<uuid:company_id>/designations/",
        DesignationListCreateView.as_view(),
        name="designation-list-create",
    ),
    path(
        "<uuid:company_id>/designations/<uuid:designation_id>/",
        DesignationDetailUpdateView.as_view(),
        name="designation-detail-update",
    ),
    path(
        "<uuid:company_id>/designations/<uuid:designation_id>/status/",
        DesignationStatusView.as_view(),
        name="designation-status",
    ),
    path(
        "<uuid:company_id>/employment-types/",
        EmploymentTypeListCreateView.as_view(),
        name="employment-type-list-create",
    ),

    path(
        "<uuid:company_id>/employment-types/<uuid:employment_type_id>/",
        EmploymentTypeDetailUpdateView.as_view(),
        name="employment-type-detail-update",
    ),

    path(
        "<uuid:company_id>/employment-types/<uuid:employment_type_id>/status/",
        EmploymentTypeStatusView.as_view(),
        name="employment-type-status",
    ),
        path(
        "<uuid:company_id>/employees/",
        EmployeeListCreateView.as_view(),
        name="employee-list-create",
    ),

    path(
        "<uuid:company_id>/employees/<uuid:employee_id>/",
        EmployeeDetailUpdateView.as_view(),
        name="employee-detail-update",
    ),

    path(
        "<uuid:company_id>/employees/<uuid:employee_id>/status/",
        EmployeeStatusView.as_view(),
        name="employee-status",
    ),
    path(
        "<uuid:company_id>/employees/<uuid:employee_id>/addresses/",
        EmployeeAddressListCreateView.as_view(),
        name="employee-address-list-create"
    ),

    path(
        "<uuid:company_id>/employees/<uuid:employee_id>/addresses/<uuid:address_id>/",
        EmployeeAddressDetailUpdateView.as_view(),
        name="employee-address-detail-update"
    ),
    path(
        "<uuid:company_id>/employees/<uuid:employee_id>/emergency-contacts/",
        EmergencyContactListCreateView.as_view(),
        name="emergency-contact-list-create"
    ),
    path(
        "<uuid:company_id>/employees/<uuid:employee_id>/emergency-contacts/<uuid:contact_id>/",
        EmergencyContactDetailUpdateView.as_view(),
        name="emergency-contact-detail-update"
    ),
    path(
        "<uuid:company_id>/employees/<uuid:employee_id>/documents/",
        EmployeeDocumentListCreateView.as_view(),
        name="employee-document-list-create"
    ),
    path(
        "<uuid:company_id>/employees/<uuid:employee_id>/documents/<uuid:document_id>/download/",
        EmployeeDocumentDownloadView.as_view(),
        name="employee-document-download"
    ),
    path(
        "<uuid:company_id>/employees/<uuid:employee_id>/documents/<uuid:document_id>/",
        EmployeeDocumentDetailUpdateView.as_view(),
        name="employee-document-detail-update"
    ),
    path(
        "<uuid:company_id>/employees/<uuid:employee_id>/documents/<uuid:document_id>/verify/",
        EmployeeDocumentVerificationView.as_view(),
        name="employee-document-verification"
    ),
    path(
        "<uuid:company_id>/employees/<uuid:employee_id>/bank-details/",
        EmployeeBankDetailListCreateView.as_view(),
        name="employee-bank-detail-list-create"
    ),
    path(
        "<uuid:company_id>/employees/<uuid:employee_id>/bank-details/<uuid:bank_detail_id>/",
        EmployeeBankDetailUpdateView.as_view(),
        name="employee-bank-detail-update"
    ),
    path(
        "<uuid:company_id>/employees/<uuid:employee_id>/bank-details/<uuid:bank_detail_id>/verify/",
        EmployeeBankDetailVerificationView.as_view(),
        name="employee-bank-detail-verification"
    ),
]