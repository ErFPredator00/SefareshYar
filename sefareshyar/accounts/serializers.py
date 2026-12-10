from django.contrib.auth.models import User
from django.contrib.auth.password_validation import password_changed
from rest_framework import serializers

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only = True , min_length= 6)
    password2 = serializers.CharField(write_only = True , min_length = 6)


    class meta:
        model = User
        fields = ["id","username","email","password","password2"]
        extra_kwargs={
            "email" : {"reqiered" : False , "allow_blank": True},
        }
    def validate(self,attrs):
        if attrs["password"] != attrs["password2"]:
            raise serializers.ValidationError(
                {"password" : "رمز عبور و تکرار آن یکسان نیستند"}
            )
        return attrs
    def create(self,validated_data):
        validated_data.pop("password2")
        user = User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email", ""),
            password=validated_data["password"],
        )
        return user

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "date_joined"]
        read_only_fields = ["id", "date_joined"]