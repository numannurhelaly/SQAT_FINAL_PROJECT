"""API helpers used to prepare test data quickly (fresh users and bookings)."""
import random
import time
from datetime import date, timedelta
import requests
from test_data import API_URL, SLOTS


def api(method, path, token=None, **kw):
    headers = {"Authorization": "Bearer " + token} if token else {}
    return requests.request(method, API_URL + path, headers=headers, timeout=20, **kw)


def api_token(email, password):
    return api("POST", "/auth/login", json={"email": email, "password": password}).json()["token"]


def new_patient():
    ts = int(time.time() * 1000)
    p = {"name": f"Tester{ts}", "phone": "01900000000", "email": f"tester{ts}@example.com", "address": "Dhaka", "password": "12345678"}
    assert api("POST", "/auth/register", json=p).status_code == 201
    return p


def doctor_id(name):
    return next(d["id"] for d in api("GET", "/doctors").json() if d["name"] == name)


def free_slot(doc_id):
    """Returns a random future date and the first open time of that doctor on that date."""
    day = (date.today() + timedelta(days=random.randint(30, 300))).isoformat()
    taken = api("GET", f"/appointments/slots?doctor={doc_id}&date={day}").json()["taken"]
    return day, next(s for s in SLOTS if s not in taken)


def book(token, doc_id, day, time_):
    return api("POST", "/appointments", token, json={"doctorId": doc_id, "date": day, "time": time_, "reason": "Automated test"})
