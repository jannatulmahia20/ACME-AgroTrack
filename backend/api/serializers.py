
from rest_framework import serializers
from django.contrib.auth.models import User
from .models import (
    Product,
    Customer,
    SalesOrder,
    SalesOrderItem,
    InventoryTransaction
)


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


class SalesOrderItemSerializer(serializers.ModelSerializer):

    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )

    product_code = serializers.CharField(
        source='product.product_id',
        read_only=True
    )

    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = SalesOrderItem
        fields = [
            'id',
            'product',
            'product_name',
            'product_code',
            'quantity',
            'unit_price',
            'subtotal'
        ]
        read_only_fields = [
            'unit_price',
            'subtotal'
        ]

    def get_subtotal(self, obj):
        return obj.quantity * obj.unit_price


class SalesOrderSerializer(serializers.ModelSerializer):

    customer_name = serializers.CharField(
        source='customer.name',
        read_only=True
    )

    customer_code = serializers.CharField(
        source='customer.customer_id',
        read_only=True
    )

    items = SalesOrderItemSerializer(many=True)

    class Meta:
        model = SalesOrder
        fields = [
            'id',
            'order_id',
            'customer',
            'customer_name',
            'customer_code',
            'status',
            'total_amount',
            'order_date',
            'items',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'total_amount',
            'order_date',
            'created_at',
            'updated_at'
        ]

    def create(self, validated_data):

        items_data = validated_data.pop('items')

        order = SalesOrder.objects.create(
            **validated_data
        )

        total = 0

        for item_data in items_data:

            product = item_data['product']
            quantity = item_data['quantity']

            unit_price = product.price

            SalesOrderItem.objects.create(
                order=order,
                product=product,
                quantity=quantity,
                unit_price=unit_price
            )

            total += quantity * unit_price

        order.total_amount = total
        order.save(update_fields=['total_amount'])

        return order

    def update(self, instance, validated_data):

        items_data = validated_data.pop('items', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()

        if items_data is not None:

            instance.items.all().delete()

            total = 0

            for item_data in items_data:

                product = item_data['product']
                quantity = item_data['quantity']

                unit_price = product.price

                SalesOrderItem.objects.create(
                    order=instance,
                    product=product,
                    quantity=quantity,
                    unit_price=unit_price
                )

                total += quantity * unit_price

            instance.total_amount = total
            instance.save(update_fields=['total_amount'])

        return instance
class RegisterSerializer(serializers.ModelSerializer):

    password = serializers.CharField(
        write_only=True,
        min_length=8,
        style={'input_type': 'password'}
    )

    confirm_password = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'}
    )

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'password',
            'confirm_password'
        ]

    def validate(self, data):

        if data['password'] != data['confirm_password']:
            raise serializers.ValidationError({
                'confirm_password': 'Passwords do not match.'
            })

        return data

    def validate_email(self, value):

        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                'This email is already registered.'
            )

        return value

    def create(self, validated_data):

        validated_data.pop('confirm_password')

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password']
        )

        return user
class InventoryTransactionSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(
        source='product.name',
        read_only=True
    )

    product_code = serializers.CharField(
        source='product.product_id',
        read_only=True
    )

    performed_by_username = serializers.CharField(
        source='performed_by.username',
        read_only=True
    )

    class Meta:
        model = InventoryTransaction
        fields = [
            'id',
            'product',
            'product_name',
            'product_code',
            'transaction_type',
            'quantity',
            'performed_by',
            'performed_by_username',
            'created_at'
        ]

        read_only_fields = [
            'id',
            'performed_by',
            'created_at'
        ]