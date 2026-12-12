from selenium.webdriver.common.by import By
from .base_page import BasePage


class DashboardPage(BasePage):
    def load(self):
        self.open("/dashboard")
        self.el("//h1[contains(.,'Welcome back')]")
        return self

    def stat(self, label):
        return int(self.el(f"//div[@class='stat'][.//small[normalize-space()='{label}']]//b").text)

    def cancel_first(self):
        self.click_button("Cancel")
        self.wait().until(lambda d: d.switch_to.alert)
        self.driver.switch_to.alert.accept()
