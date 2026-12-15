from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet

from .models import Order
from .serializers import OrderSerializer


class OrderViewSet(ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [SearchFilter, OrderingFilter]
    search_fields = ["customer__instagram_id", "note"]
    ordering_fields = ["created_at", "status"]

    def get_queryset(self):
        queryset = Order.objects.filter(owner=self.request.user)

        # فیلتر بر اساس وضعیت
        status_param = self.request.query_params.get("status")
        if status_param:
            queryset = queryset.filter(status=status_param)

        # فیلتر بر اساس مشتری
        customer_param = self.request.query_params.get("customer")
        if customer_param:
            queryset = queryset.filter(customer_id=customer_param)

        return queryset

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def perform_destroy(self, instance):
        owner = instance.owner
        instance.delete()

        # شماره‌گذاری مجدد از ۱
        orders = Order.objects.filter(owner=owner).order_by("created_at")
        for index, order in enumerate(orders, start=1):
            order.order_number = index
            order.save(update_fields=["order_number"])

    @action(detail=True, methods=["post"])
    def change_status(self, request, pk=None):
        order = self.get_object()
        new_status = request.data.get("status")

        valid_statuses = [choice[0] for choice in Order.Status.choices]
        if new_status not in valid_statuses:
            return Response(
                {"error": "وضعیت نامعتبر است."},
                status=400,
            )

        order.status = new_status
        order.save()
        return Response(OrderSerializer(order).data)