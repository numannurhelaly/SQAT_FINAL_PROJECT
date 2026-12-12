from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select
from .base_page import BasePage

SET_VALUE = ("var s=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;"
             "s.call(arguments[0],arguments[1]);arguments[0].dispatchEvent(new Event('input',{bubbles:true}));")


class BookingPage(BasePage):
    DOCTOR = "//label[normalize-space()='Doctor']/following-sibling::select"
    DATE = "//label[normalize-space()='Preferred date']/following-sibling::input"
    TIME = "//label[normalize-space()='Preferred time']/following-sibling::select"

    def load(self):
        self.open("/book")
        self.el(self.DOCTOR)
        self.wait().until(lambda d: len(Select(d.find_element(By.XPATH, self.DOCTOR)).options) > 1)
        return self

    def choose_doctor(self, name):
        self.select(self.DOCTOR, name)

    def set_date(self, value):
        self.driver.execute_script(SET_VALUE, self.el(self.DATE), value)

    def min_date(self):
        return self.el(self.DATE).get_attribute("min")

    def time_options(self):
        return [(o.text, not o.is_enabled()) for o in Select(self.el(self.TIME)).options]

    def choose_time(self, label):
        self.select(self.TIME, label)

    def reason(self, text):
        self.type("//label[normalize-space()='Reason for visit']/following-sibling::textarea", text)

    def confirm(self):
        self.click_button("Confirm booking")
