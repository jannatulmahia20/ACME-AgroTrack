
from django.db import models
from django.core.validators import MinValueValidator


class Product(models.Model):

    CATEGORY_CHOICES = [
        ('Insecticide', 'Insecticide'),
        ('Fungicide', 'Fungicide'),
        ('Herbicide', 'Herbicide'),
        ('Fertilizer', 'Fertilizer'),
        ('Other', 'Other'),
    ]

    product_id = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=150)
    category = models.CharField(
        max_length=50,
        choices=CATEGORY_CHOICES
    )
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0.01)]
    )
    stock = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.product_id} - {self.name}"

class Customer(models.Model):

    CUSTOMER_TYPE_CHOICES = [
        ('Distributor', 'Distributor'),
        ('Dealer', 'Dealer'),
        ('Retailer', 'Retailer'),
    ]

    customer_id = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=150)
    customer_type = models.CharField(
        max_length=20,
        choices=CUSTOMER_TYPE_CHOICES
    )
    phone = models.CharField(max_length=20)
    location = models.CharField(max_length=100)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.customer_id} - {self.name}"
