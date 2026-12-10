
from django.contrib import admin
from django.urls import path
from api import views

# JWT Authentication
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path('admin/', admin.site.urls),

    # API Home
    path('api/', views.home, name='api-home'),

    # Product API
    path('api/products/', views.product_list, name='product-list'),
    path('api/products/<int:pk>/', views.product_detail, name='product-detail'),

    # Customer API
    path('api/customers/', views.customer_list, name='customer-list'),
    path('api/customers/<int:pk>/', views.customer_detail, name='customer-detail'),

    # Sales Order API
    path('api/sales-orders/', views.sales_order_list, name='sales-order-list'),
    path('api/sales-orders/<int:pk>/', views.sales_order_detail, name='sales-order-detail'),

    # Inventory API
    path(
        'api/inventory-transactions/',
        views.inventory_transaction_list,
        name='inventory-transaction-list'
    ),

    # Authentication API
    path('api/register/', views.register_user, name='register'),
    path('api/token/', TokenObtainPairView.as_view(), name='token-obtain-pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('api/profile/', views.user_profile, name='user-profile'),
]
