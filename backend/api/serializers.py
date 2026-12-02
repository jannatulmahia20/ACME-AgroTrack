from rest_framework import serializers
from .models import Product, Customer


class ProductSerializer(serializers.ModelSerializer):

    class Meta:
        model = Product
        fields = '__all__'


class CustomerSerializer(serializers.ModelSerializer):

    type = serializers.ChoiceField(
        source='customer_type',
        choices=Customer.CUSTOMER_TYPE_CHOICES
    )

    class Meta:
        model = Customer
        fields = [
            'id',
            'customer_id',
            'name',
            'type',
            'phone',
            'location',
            'created_at',
            'updated_at'
        ]