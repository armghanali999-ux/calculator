from django.urls import path

from . import views


app_name = "calculator"

urlpatterns = [
    path("", views.index, name="index"),
    path("service-worker.js", views.service_worker, name="service-worker"),
]
