import time
from pages.login_page import LoginPage
from pages.register_page import RegisterPage


def unique_email():
    return f"newuser{int(time.time() * 1000)}@example.com"


def test_fr_08_register_valid(driver):
    p = RegisterPage(driver).load()
    p.register("Test User", "01900000000", unique_email(), "Dhaka", "12345678")
    p.wait_url("/login")
    assert "Registration successful" in LoginPage(driver).message()


def test_fr_09_register_duplicate_email(driver):
    p = RegisterPage(driver).load()
    p.register("Test User", "01900000000", "numan@gmail.com", "Dhaka", "12345678")
    assert p.error() == "This email is already registered."


def test_fr_10_register_empty_full_name(driver):
    p = RegisterPage(driver).load()
    p.register("", "01900000000", unique_email(), "Dhaka", "12345678")
    assert p.error() == "Full name is required."


def test_fr_11_register_invalid_email(driver):
    p = RegisterPage(driver).load()
    p.register("Test User", "01900000000", "abc", "Dhaka", "12345678")
    assert p.error() == "Enter a valid email address."


def test_fr_12_register_short_password(driver):
    p = RegisterPage(driver).load()
    p.register("Test User", "01900000000", unique_email(), "Dhaka", "abc123")
    assert p.error() == "Password must be at least 8 characters."
