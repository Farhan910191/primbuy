from rest_framework import generics, status, permissions, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.db.models import Q

from .models import Product, Review, CartItem, Order, OrderItem
from .serializers import (
    RegisterSerializer, UserSerializer,
    ProductListSerializer, ProductDetailSerializer, ReviewSerializer,
    CartItemSerializer, OrderSerializer,
)



class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get('username', '')
        password = request.data.get('password', '')

        # Allow login with email or username
        user = authenticate(username=username, password=password)
        if user is None:
            # Try email
            try:
                user_obj = User.objects.get(email=username)
                user = authenticate(username=user_obj.username, password=password)
            except User.DoesNotExist:
                pass

        if user is None:
            return Response(
                {'error': 'Invalid credentials'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }
        })


class UserProfileView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user



class ProductListView(generics.ListAPIView):
    serializer_class = ProductListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = Product.objects.all()

        # Category filter
        category = self.request.query_params.get('category')
        if category:
            queryset = queryset.filter(category=category)

        # Price range filter
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        if min_price:
            queryset = queryset.filter(price__gte=min_price)
        if max_price:
            queryset = queryset.filter(price__lte=max_price)

        # Size filter
        size = self.request.query_params.get('size')
        if size:
            queryset = queryset.filter(sizes__contains=size)

        # Color filter
        color = self.request.query_params.get('color')
        if color:
            queryset = queryset.filter(colors__contains=color)

        # New arrivals filter
        new_arrivals = self.request.query_params.get('new_arrivals')
        if new_arrivals == 'true':
            queryset = queryset.filter(is_new_arrival=True)

        # Top selling filter
        top_selling = self.request.query_params.get('top_selling')
        if top_selling == 'true':
            queryset = queryset.filter(is_top_selling=True)

        # Search
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(description__icontains=search)
            )

        # Sorting
        sort = self.request.query_params.get('sort', '-created_at')
        if sort in ['price', '-price', 'rating', '-rating', 'name', '-name', '-created_at']:
            queryset = queryset.order_by(sort)

        return queryset


class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductDetailSerializer
    permission_classes = [permissions.AllowAny]


class ProductReviewCreateView(generics.CreateAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        product = Product.objects.get(pk=self.kwargs['pk'])
        serializer.save(user=self.request.user, product=product)
        # Update product review count and rating
        reviews = product.reviews.all()
        product.review_count = reviews.count()
        product.rating = sum(r.rating for r in reviews) / product.review_count
        product.save()



class CartListView(generics.ListCreateAPIView):
    serializer_class = CartItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CartItem.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        product_id = serializer.validated_data['product_id']
        size = serializer.validated_data.get('size', '')
        color = serializer.validated_data.get('color', '')

        existing = CartItem.objects.filter(
            user=self.request.user,
            product_id=product_id,
            size=size,
            color=color
        ).first()

        if existing:
            existing.quantity += serializer.validated_data.get('quantity', 1)
            existing.save()
            return existing

        serializer.save(user=self.request.user)


class CartItemUpdateView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = CartItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return CartItem.objects.filter(user=self.request.user)



class OrderListCreateView(generics.ListCreateAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)

    def create(self, request, *args, **kwargs):
        cart_items = CartItem.objects.filter(user=request.user)
        if not cart_items.exists():
            return Response(
                {'error': 'Cart is empty'},
                status=status.HTTP_400_BAD_REQUEST
            )

        subtotal = sum(
            item.product.price * item.quantity for item in cart_items
        )
        discount = request.data.get('discount_amount', 0)
        delivery_fee = request.data.get('delivery_fee', 0)
        total = float(subtotal) - float(discount) + float(delivery_fee)

        # Create order
        order = Order.objects.create(
            user=request.user,
            total=total,
            discount_amount=discount,
            delivery_fee=delivery_fee,
        )

        # Create order items from cart
        for item in cart_items:
            OrderItem.objects.create(
                order=order,
                product=item.product,
                quantity=item.quantity,
                price=item.product.price,
                size=item.size,
                color=item.color,
            )

        # Clear cart
        cart_items.delete()

        serializer = self.get_serializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
