
from django.db import transaction
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.decorators import permission_classes, api_view
from rest_framework.response import Response
from rest_framework import status

from .models import (
    Product,
    Customer,
    SalesOrder,
    InventoryTransaction
)

from .serializers import (
    ProductSerializer,
    CustomerSerializer,
    SalesOrderSerializer,
    RegisterSerializer,
    InventoryTransactionSerializer
)


# PRODUCT API

@api_view(['GET', 'POST'])
def product_list(request):

    if request.method == 'GET':
        products = Product.objects.all().order_by('-created_at')
        serializer = ProductSerializer(products, many=True)
        return Response(serializer.data)

    serializer = ProductSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
def product_detail(request, pk):

    try:
        product = Product.objects.get(pk=pk)
    except Product.DoesNotExist:
        return Response(
            {'error': 'Product not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':
        return Response(ProductSerializer(product).data)

    elif request.method in ['PUT', 'PATCH']:
        serializer = ProductSerializer(
            product,
            data=request.data,
            partial=(request.method == 'PATCH')
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        product.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# CUSTOMER API

@api_view(['GET', 'POST'])
def customer_list(request):

    if request.method == 'GET':
        customers = Customer.objects.all().order_by('-created_at')
        serializer = CustomerSerializer(customers, many=True)
        return Response(serializer.data)

    serializer = CustomerSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
def customer_detail(request, pk):

    try:
        customer = Customer.objects.get(pk=pk)
    except Customer.DoesNotExist:
        return Response(
            {'error': 'Customer not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':
        return Response(CustomerSerializer(customer).data)

    elif request.method in ['PUT', 'PATCH']:
        serializer = CustomerSerializer(
            customer,
            data=request.data,
            partial=(request.method == 'PATCH')
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        customer.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# SALES ORDER API

@api_view(['GET', 'POST'])
def sales_order_list(request):

    if request.method == 'GET':
        orders = SalesOrder.objects.select_related(
            'customer'
        ).prefetch_related(
            'items__product'
        ).order_by('-created_at')

        serializer = SalesOrderSerializer(orders, many=True)
        return Response(serializer.data)

    serializer = SalesOrderSerializer(data=request.data)

    if serializer.is_valid():
        try:
            with transaction.atomic():
                order = serializer.save()

            return Response(
                SalesOrderSerializer(order).data,
                status=status.HTTP_201_CREATED
            )

        except Exception as error:
            return Response(
                {'error': str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PATCH', 'DELETE'])
def sales_order_detail(request, pk):

    try:
        order = SalesOrder.objects.select_related(
            'customer'
        ).prefetch_related(
            'items__product'
        ).get(pk=pk)

    except SalesOrder.DoesNotExist:
        return Response(
            {'error': 'Sales order not found'},
            status=status.HTTP_404_NOT_FOUND
        )

    if request.method == 'GET':
        return Response(SalesOrderSerializer(order).data)

    elif request.method == 'PATCH':
        serializer = SalesOrderSerializer(
            order,
            data=request.data,
            partial=True
        )

        if serializer.is_valid():
            try:
                with transaction.atomic():
                    updated_order = serializer.save()

                return Response(SalesOrderSerializer(updated_order).data)

            except Exception as error:
                return Response(
                    {'error': str(error)},
                    status=status.HTTP_400_BAD_REQUEST
                )

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        order.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# INVENTORY TRANSACTION API

@api_view(['GET', 'POST'])
def inventory_transaction_list(request):

    if request.method == 'GET':
        transactions = InventoryTransaction.objects.select_related(
            'product',
            'performed_by'
        ).order_by('-created_at')

        serializer = InventoryTransactionSerializer(
            transactions,
            many=True
        )
        return Response(serializer.data)

    serializer = InventoryTransactionSerializer(data=request.data)

    if serializer.is_valid():
        try:
            with transaction.atomic():

                # Lock the product row to prevent simultaneous stock updates.
                product = Product.objects.select_for_update().get(
                    pk=serializer.validated_data['product'].pk
                )

                quantity = serializer.validated_data['quantity']
                transaction_type = serializer.validated_data['transaction_type']

                if quantity <= 0:
                    return Response(
                        {'error': 'Quantity must be greater than zero.'},
                        status=status.HTTP_400_BAD_REQUEST
                    )

                if transaction_type == 'Stock Out':
                    if product.stock < quantity:
                        return Response(
                            {
                                'error': (
                                    f'Insufficient stock. Available stock: '
                                    f'{product.stock}'
                                )
                            },
                            status=status.HTTP_400_BAD_REQUEST
                        )

                    product.stock -= quantity

                elif transaction_type == 'Stock In':
                    product.stock += quantity

                product.save(update_fields=['stock', 'updated_at'])

                inventory_transaction = serializer.save(
                    product=product,
                    performed_by=request.user
                )

            return Response(
                InventoryTransactionSerializer(inventory_transaction).data,
                status=status.HTTP_201_CREATED
            )

        except Product.DoesNotExist:
            return Response(
                {'error': 'Product not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        except Exception as error:
            return Response(
                {'error': str(error)},
                status=status.HTTP_400_BAD_REQUEST
            )

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# API HOME

@api_view(['GET'])
@permission_classes([AllowAny])
def home(request):
    return Response({
        "message": "Welcome to ACME AgroTrack API!",
        "status": "Backend is running successfully"
    })


# AUTHENTICATION API

@api_view(['POST'])
@permission_classes([AllowAny])
def register_user(request):

    serializer = RegisterSerializer(data=request.data)

    if serializer.is_valid():
        user = serializer.save()

        return Response(
            {
                'message': 'Account created successfully!',
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email
                }
            },
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile(request):

    return Response({
        'id': request.user.id,
        'username': request.user.username,
        'email': request.user.email
    })
