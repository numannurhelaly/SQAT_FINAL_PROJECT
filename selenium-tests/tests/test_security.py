from helpers import api, api_token
from pages.login_page import LoginPage
from test_data import BASE_URL, PATIENT


def test_fr_29_patient_cannot_access_admin(driver):
    LoginPage(driver).login_as(PATIENT)
    driver.get(BASE_URL + "/admin")
    LoginPage(driver).wait_url("/login")
    token = api_token(PATIENT["email"], PATIENT["password"])
    r = api("GET", "/admin/stats", token)
    assert r.status_code == 403 and r.json()["message"] == "Access denied."


def test_fr_30_missing_token_and_sql_injection(driver):
    assert api("GET", "/admin/stats").status_code == 401
    assert api("GET", "/appointments/mine", "this.is.not-a-valid-token").status_code == 401
    p = LoginPage(driver).load()
    p.login("' OR '1'='1", "' OR '1'='1")
    assert "valid email" in p.error()
    assert p.token() is None
