from django.contrib import admin

from .models import Customer


@admin.register(Customer)
class CustomerAdmin(admin.ModelAdmin):
    list_display = ("instagram_id", "phone", "owner", "created_at")
    list_filter = ("owner",)
    search_fields = ("instagram_id", "phone")