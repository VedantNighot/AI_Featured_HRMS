from django.urls import path

from .views import (
    DesignationListCreateView,
    DesignationDetailUpdateView,
    DesignationStatusView,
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
]