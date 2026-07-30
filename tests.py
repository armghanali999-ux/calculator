from django.test import TestCase
from django.urls import reverse


class CalculatorPageTests(TestCase):
    def test_calculator_page_loads(self):
        response = self.client.get(reverse("calculator:index"))

        self.assertEqual(response.status_code, 200)
        self.assertContains(response, "Armaghan")
        self.assertContains(response, "data-theme-choice=\"studio\"")
        self.assertContains(response, "data-theme-choice=\"midnight\"")
        self.assertContains(response, "data-theme-choice=\"ocean\"")
        self.assertContains(response, "manifest.webmanifest")
        self.assertContains(response, "apple-touch-icon")

    def test_service_worker_is_available_at_the_site_root(self):
        response = self.client.get(reverse("calculator:service-worker"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response["Content-Type"], "application/javascript")
        self.assertEqual(response["Service-Worker-Allowed"], "/")
        self.assertContains(response, "calculator/app.js")
