import time
from helpers import api, api_token, book, doctor_id, free_slot, new_patient
from pages.admin_page import AdminPage
from pages.login_page import LoginPage
from test_data import ADMIN, DOCTOR


def pending_for_new_patient():
    user = new_patient()
    token = api_token(user["email"], user["password"])
    day, slot = free_slot(doctor_id(DOCTOR))
    assert book(token, doctor_id(DOCTOR), day, slot).status_code == 201
    return user, token


def test_fr_24_admin_dashboard_counts(driver):
    LoginPage(driver).login_as(ADMIN)
    a = AdminPage(driver)
    a.wait_url("/admin")
    a.el("//h1[normalize-space()='Admin dashboard']")
    assert a.stat("Total patients") >= 6 and a.stat("Total doctors") >= 6
    assert a.stat("Departments") >= 8 and a.stat("Appointments") >= 9


def test_fr_25_admin_approves_appointment(driver):
    user, token = pending_for_new_patient()
    LoginPage(driver).login_as(ADMIN)
    a = AdminPage(driver)
    a.el("//h1[normalize-space()='Admin dashboard']")
    a.tab("Appointments")
    a.act_on(user["name"], "Approve")
    a.status_of(user["name"], "Approved")
    assert api("GET", "/appointments/mine", token).json()[0]["status"] == "approved"


def test_fr_26_admin_rejects_appointment(driver):
    user, token = pending_for_new_patient()
    LoginPage(driver).login_as(ADMIN)
    a = AdminPage(driver)
    a.el("//h1[normalize-space()='Admin dashboard']")
    a.tab("Appointments")
    a.act_on(user["name"], "Reject")
    a.status_of(user["name"], "Rejected")
    assert api("GET", "/appointments/mine", token).json()[0]["status"] == "rejected"


def test_fr_27_admin_adds_doctor(driver):
    name = f"Dr. Test {int(time.time())}"
    LoginPage(driver).login_as(ADMIN)
    a = AdminPage(driver)
    a.el("//h1[normalize-space()='Admin dashboard']")
    a.tab("Doctors")
    a.add_doctor(name, "Medicine", "Sun to Thu, 10:00 AM to 2:00 PM")
    a.el(f"//td[contains(.,'{name}')]")
    assert any(d["name"] == name for d in api("GET", "/doctors").json())


def test_fr_28_add_and_remove_department(driver):
    name = f"TestDept{int(time.time())}"
    LoginPage(driver).login_as(ADMIN)
    a = AdminPage(driver)
    a.el("//h1[normalize-space()='Admin dashboard']")
    a.tab("Departments")
    a.add_department(name)
    a.el(f"//td[normalize-space()='{name}']")
    a.remove_department(name)
    a.wait().until(lambda d: all(x["name"] != name for x in api("GET", "/departments").json()))
    token = api_token(ADMIN["email"], ADMIN["password"])
    cardiology = next(x["id"] for x in api("GET", "/departments").json() if x["name"] == "Cardiology")
    r = api("DELETE", f"/admin/departments/{cardiology}", token)
    assert r.status_code == 400 and "still has doctors" in r.json()["message"]
