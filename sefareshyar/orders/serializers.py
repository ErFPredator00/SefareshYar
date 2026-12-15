from rest_framework import serializers

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.ReadOnlyField()

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "product_name",
            "size",
            "color",
            "quantity",
            "unit_price",
            "subtotal",
        ]
        read_only_fields = ["id", "subtotal"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)
    customer_instagram = serializers.CharField(source="customer.instagram_id", read_only=True)
    total_price = serializers.ReadOnlyField()

    class Meta:
        model = Order
        fields = [
            "id",
            "order_number",
            "customer",
            "customer_instagram",
            "status",
            "note",
            "items",
            "total_price",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "order_number",
            "status",
            "created_at",
            "updated_at",
            "total_price",
        ]

    def create(self, validated_data):
        items_data = validated_data.pop("items")

        owner = validated_data["owner"]
        last_order = Order.objects.filter(owner=owner).order_by("-order_number").first()
        next_number = (last_order.order_number or 0) + 1 if last_order else 1

        order = Order.objects.create(order_number=next_number, **validated_data)
        for item_data in items_data:
            OrderItem.objects.create(order=order, **item_data)
        return order

    def update(self, instance, validated_data):
        items_data = validated_data.pop("items", None)

        instance.note = validated_data.get("note", instance.note)
        instance.customer = validated_data.get("customer", instance.customer)
        instance.save()

        if items_data is not None:
            instance.items.all().delete()
            for item_data in items_data:
                OrderItem.objects.create(order=instance, **item_data)

        return instance