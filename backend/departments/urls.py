from django.urls import path
from .views import (
    DepartmentListCreateView,
    DepartmentDetailUpdateView,
    DepartmentStatusView
)

urlpatterns = [
    path(
        "<uuid:company_id>/departments/",
        DepartmentListCreateView.as_view(),
        name="department-list-create"
    ),
    path(
        "<uuid:company_id>/departments/<uuid:department_id>/",
        DepartmentDetailUpdateView.as_view(),
        name="department-detail-update"
    ),
    path(
        "<uuid:company_id>/departments/<uuid:department_id>/status/",
        DepartmentStatusView.as_view(),
        name="department-status"
    ),
]