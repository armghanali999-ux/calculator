# Armaghan Calculator

A responsive basic and scientific calculator implemented as a reusable Django application. It includes three visual themes, keyboard controls, calculation history, PWA metadata, icons, and an offline service worker.

## Repository contents

This repository is the `calculator` Django app, not an entire Django site. Add it to an existing Django project to run it.

## Integration

1. Create and activate a Python virtual environment.
2. Install the dependency:

```powershell
pip install -r requirements.txt
```

3. Copy this repository as a `calculator` package beside your Django project's `manage.py`.
4. Add `calculator` to `INSTALLED_APPS`.
5. Include the app routes in the project's root `urls.py`:

```python
from django.urls import include, path

urlpatterns = [
    path("", include("calculator.urls")),
]
```

6. Run the Django development server:

```powershell
python manage.py runserver
```

Then open <http://127.0.0.1:8000/>.

## Features

- Basic and scientific calculator modes
- Studio, Midnight, and Ocean themes
- DEG/RAD trigonometry modes
- Keyboard controls and calculation history
- Responsive interface and PWA assets
- Django-rendered service worker with the correct content type

## Notes

GitHub Pages cannot execute Django/Python code. This repository is suitable for GitHub source hosting, while a live Django deployment requires a Python-capable host.

## License

MIT