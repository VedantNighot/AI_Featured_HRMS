from django.urls import path
from .views import DepartmentListCreateView

urlpatterns = [
    path(
        "<uuid:company_id>/departments/",
        DepartmentListCreateView.as_view(),
        name="department-list-create"
    ),
]