
from django.contrib import admin
from django.urls import path
from api import views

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
]
