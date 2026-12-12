import time
from helpers import api, api_token, new_patient
from pages.admin_page import AdminPage
from pages.login_page import LoginPage
from test_data import ADMIN, PATIENT


def test_fr_01_login_valid_patient(driver):
    LoginPage(driver).load().login(PATIENT["email"], PATIENT["password"])
    LoginPage(driver).wait_url("/dashboard")
    assert "Welcome back, Numan" in LoginPage(driver).body_text()


def test_fr_02_login_valid_admin(driver):
    LoginPage(driver).load().login(ADMIN["email"], ADMIN["password"])
    LoginPage(driver).wait_url("/admin")
    assert "Admin dashboard" in LoginPage(driver).body_text()


def test_fr_03_login_wrong_password(driver):
    p = LoginPage(driver).load()
    p.login(PATIENT["email"], "wrongpass1")
    assert p.error() == "Invalid email or password."
    assert "/login" in driver.current_url


def test_fr_04_login_unregistered_email(driver):
    p = LoginPage(driver).load()
    p.login("nobody@example.com", "12345678")
    assert p.error() == "Invalid email or password."


def test_fr_05_login_empty_fields(driver):
    p = LoginPage(driver).load()
    p.login("", "")
    assert "valid email" in p.error()
    assert "/login" in driver.current_url


def test_fr_06_logout_ends_session(driver):
    p = LoginPage(driver)
    p.login_as(PATIENT)
    p.el("//h1[contains(.,'Welcome back')]")
    assert p.token()
    p.logout()
    p.wait_url("/login")
    assert p.token() is None
    p.open("/dashboard")
    p.wait_url("/login")


def test_fr_07_deactivated_account_cannot_login(driver):
    user = new_patient()
    admin = api_token("admin@gmail.com", "12345678")
    uid = next(u["id"] for u in api("GET", "/admin/patients", admin).json() if u["email"] == user["email"])
    api("PATCH", f"/admin/patients/{uid}/toggle", admin)
    try:
        p = LoginPage(driver).load()
        p.login(user["email"], user["password"])
        assert p.error() == "This account is deactivated."
    finally:
        api("PATCH", f"/admin/patients/{uid}/toggle", admin)
