from django.shortcuts import render


def index(request):
    return render(request, "calculator/index.html")


def service_worker(request):
    response = render(
        request,
        "calculator/service-worker.js",
        content_type="application/javascript",
    )
    response["Service-Worker-Allowed"] = "/"
    response["Cache-Control"] = "no-cache"
    return response
