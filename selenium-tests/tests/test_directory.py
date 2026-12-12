from selenium.webdriver.common.by import By
from pages.doctors_page import DoctorsPage


def test_fr_13_doctor_cards_show_details(driver):
    cards = DoctorsPage(driver).load().cards_text()
    assert len(cards) >= 6
    first = next(c for c in cards if "Dr. Tanvir Ahmed" in c)
    assert "Cardiology" in first and "Sun to Thu" in first


def test_fr_14_search_by_name(driver):
    p = DoctorsPage(driver).load()
    p.search("Tanvir")
    p.wait().until(lambda d: len(p.cards_text()) == 1)
    assert "Dr. Tanvir Ahmed" in p.cards_text()[0]


def test_fr_15_filter_by_department(driver):
    p = DoctorsPage(driver).load()
    p.search("", "Neurology")
    p.wait().until(lambda d: len(p.cards_text()) >= 1 and all("Neurology" in c for c in p.cards_text()))
    assert any("Dr. Farhana Islam" in c for c in p.cards_text())


def test_fr_16_no_results_message(driver):
    p = DoctorsPage(driver).load()
    p.search("zzzz")
    assert p.error() == "No results found."


def test_fr_17_departments_page_public(driver):
    p = DoctorsPage(driver)
    p.open("/departments")
    p.wait().until(lambda d: len(d.find_elements(By.XPATH, "//div[contains(@class,'grid')]/div[contains(@class,'card')]")) >= 8)
    assert "Cardiology" in p.body_text() and "doctor(s)" in p.body_text()
