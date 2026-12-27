from django.urls import path

from .views import (
    DesignationListCreateView,
    DesignationDetailUpdateView,
    DesignationStatusView,
    EmploymentTypeListCreateView,
    EmploymentTypeDetailUpdateView,
    EmploymentTypeStatusView,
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

]