from selenium.webdriver.common.by import By
from .base_page import BasePage


class DoctorsPage(BasePage):
    CARDS = "//div[contains(@class,'grid')]/div[contains(@class,'card')]"

    def load(self):
        self.open("/doctors")
        self.wait().until(lambda d: len(d.find_elements(By.XPATH, self.CARDS)) > 0)
        return self

    def search(self, text="", department=None):
        self.type("//input[@placeholder='Search doctor by name']", text)
        if department:
            self.select("//select", department)
        self.click_button("Search")

    def cards_text(self):
        return self.driver.execute_script(
            "return Array.from(document.querySelectorAll('main .grid > .card')).map(e => e.innerText)")
