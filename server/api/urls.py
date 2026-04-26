from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    # Auth
    path('auth/register/', views.RegisterView.as_view(), name='register'),
    path('auth/login/', views.LoginView.as_view(), name='login'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/profile/', views.UserProfileView.as_view(), name='profile'),

    # Products
    path('products/', views.ProductListView.as_view(), name='product-list'),
    path('products/<int:pk>/', views.ProductDetailView.as_view(), name='product-detail'),
    path('products/<int:pk>/reviews/', views.ProductReviewCreateView.as_view(), name='product-review'),

    # Cart
    path('cart/', views.CartListView.as_view(), name='cart-list'),
    path('cart/<int:pk>/', views.CartItemUpdateView.as_view(), name='cart-item'),

    # Orders
    path('orders/', views.OrderListCreateView.as_view(), name='order-list'),
]
