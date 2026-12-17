"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from accounts.views import user_profile
from companies.views import (
    company_list,
    company_create,
    company_detail,
    company_update,
    company_deactivate,
    company_activate,
    membership_create,
    membership_list,
    membership_update_status,
    dashboard_stats,
)

from django.conf import settings
from django.conf.urls.static import static

from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)


urlpatterns = [
    path('admin/', admin.site.urls),

    path('api/v1/auth/login/',TokenObtainPairView.as_view()),
    path('api/v1/auth/refresh/',TokenRefreshView.as_view()),
    path('api/v1/auth/profile/',user_profile),
    path('api/v1/companies/',company_list),
    path('api/v1/companies/create/',company_create), 
    path('api/v1/companies/<uuid:company_id>/',company_detail),
    path('api/v1/companies/<uuid:company_id>/update/', company_update),
    path('api/v1/companies/<uuid:company_id>/deactivate/',company_deactivate),
    path('api/v1/companies/<uuid:company_id>/activate/',company_activate),
    path('api/v1/companies/memberships/create/', membership_create),
    path('api/v1/companies/memberships/',membership_list),
    path('api/v1/companies/memberships/<int:membership_id>/status/',membership_update_status),
    path('api/v1/companies/dashboard/stats/', dashboard_stats),
]

if settings.DEBUG:
    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT
    )
