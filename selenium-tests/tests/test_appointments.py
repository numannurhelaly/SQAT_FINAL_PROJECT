from datetime import date, timedelta
from helpers import api, api_token, book, doctor_id, free_slot, new_patient
from pages.booking_page import BookingPage
from pages.dashboard_page import DashboardPage
from pages.login_page import LoginPage
from test_data import DOCTOR, PATIENT


def label(t):
    h, m = t.split(":")
    return f"{int(h) % 12 or 12}:{m} {'AM' if int(h) < 12 else 'PM'}"


def test_fr_18_book_valid_appointment(driver):
    user = new_patient()
    LoginPage(driver).login_as(user)
    day, slot = free_slot(doctor_id(DOCTOR))
    b = BookingPage(driver).load()
    b.choose_doctor(DOCTOR)
    b.set_date(day)
    b.wait().until(lambda d: any(not dis for t, dis in b.time_options() if t.startswith(label(slot))))
    b.choose_time(label(slot))
    b.reason("Chest pain")
    b.confirm()
    b.wait_url("/dashboard")
    mine = api("GET", "/appointments/mine", api_token(user["email"], user["password"])).json()
    assert len(mine) == 1 and mine[0]["status"] == "pending" and mine[0]["date"] == day


def test_fr_19_past_date_not_allowed(driver):
    LoginPage(driver).login_as(PATIENT)
    b = BookingPage(driver).load()
    assert b.min_date() >= (date.today() - timedelta(days=1)).isoformat()
    token = api_token(PATIENT["email"], PATIENT["password"])
    yesterday = (date.today() - timedelta(days=1)).isoformat()
    r = book(token, doctor_id(DOCTOR), yesterday, "10:00")
    assert r.status_code == 400 and "past date" in r.json()["message"]


def test_fr_20_occupied_slot_cannot_be_booked(driver):
    a, b_user = new_patient(), new_patient()
    doc = doctor_id(DOCTOR)
    day, slot = free_slot(doc)
    assert book(api_token(a["email"], a["password"]), doc, day, slot).status_code == 201
    r = book(api_token(b_user["email"], b_user["password"]), doc, day, slot)
    assert r.status_code == 409 and r.json()["message"] == "This slot is already booked. Please choose another."
    LoginPage(driver).login_as(b_user)
    page = BookingPage(driver).load()
    page.choose_doctor(DOCTOR)
    page.set_date(day)
    page.wait().until(lambda d: any(dis and "(booked)" in t for t, dis in page.time_options()))
    assert any(t.startswith(label(slot)) and dis for t, dis in page.time_options())


def test_fr_21_history_on_dashboard(driver):
    LoginPage(driver).login_as(PATIENT)
    d = DashboardPage(driver).load()
    assert d.stat("Total appointments") >= 3
    assert d.stat("Pending") >= 0 and d.stat("Completed") >= 0
    assert "Upcoming appointments" in d.body_text()


def test_fr_22_cancel_pending_appointment(driver):
    user = new_patient()
    token = api_token(user["email"], user["password"])
    day, slot = free_slot(doctor_id(DOCTOR))
    assert book(token, doctor_id(DOCTOR), day, slot).status_code == 201
    LoginPage(driver).login_as(user)
    d = DashboardPage(driver).load()
    d.cancel_first()
    d.wait().until(lambda x: api("GET", "/appointments/mine", token).json()[0]["status"] == "cancelled")
    assert api("GET", f"/appointments/slots?doctor={doctor_id(DOCTOR)}&date={day}").json()["taken"].count(slot) == 0


def test_fr_23_book_without_doctor(driver):
    LoginPage(driver).login_as(PATIENT)
    b = BookingPage(driver).load()
    b.confirm()
    assert b.error() == "Select a doctor."
