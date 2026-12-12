from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import Select, WebDriverWait
from test_data import BASE_URL


class BasePage:
    def __init__(self, driver):
        self.driver = driver

    def open(self, path):
        self.driver.get(BASE_URL + path)
        return self

    def wait(self, seconds=20):
        return WebDriverWait(self.driver, seconds)

    @staticmethod
    def field(label, tag="*"):
        return f"//label[normalize-space()='{label}']/following-sibling::{tag}[1]"

    def el(self, xpath):
        return self.wait().until(EC.visibility_of_element_located((By.XPATH, xpath)))

    def type(self, xpath, text):
        e = self.el(xpath)
        e.clear()
        if text:
            e.send_keys(text)

    def click(self, xpath):
        self.wait().until(EC.element_to_be_clickable((By.XPATH, xpath))).click()

    def click_button(self, text):
        self.click(f"//button[normalize-space()='{text}']")

    def select(self, xpath, visible_text):
        Select(self.el(xpath)).select_by_visible_text(visible_text)

    def error(self):
        return self.el("//div[contains(@class,'msg') and contains(@class,'err')]").text

    def message(self):
        return self.el("//div[contains(@class,'msg') and not(contains(@class,'err'))]").text

    def wait_url(self, part):
        self.wait().until(EC.url_contains(part))

    def link(self, text):
        self.click(f"//a[normalize-space()='{text}']")

    def body_text(self):
        return self.driver.find_element(By.TAG_NAME, "body").text

    def token(self):
        return self.driver.execute_script("return localStorage.getItem('mb_token')")
