from .base_page import BasePage


class AdminPage(BasePage):
    def load(self):
        self.open("/admin")
        self.el("//h1[normalize-space()='Admin dashboard']")
        return self

    def tab(self, name):
        self.click(f"//div[contains(@class,'side')]//a[normalize-space()='{name}']")

    def stat(self, label):
        return int(self.el(f"//div[@class='stat'][.//small[normalize-space()='{label}']]//b").text)

    def row(self, patient_name):
        return f"//tr[td[1][normalize-space()='{patient_name}']]"

    def act_on(self, patient_name, button):
        self.click(self.row(patient_name) + f"//button[normalize-space()='{button}']")

    def status_of(self, patient_name, expected):
        return self.el(self.row(patient_name) + f"//span[contains(@class,'pill') and normalize-space()='{expected}']")

    def add_doctor(self, name, department, schedule):
        self.type("//input[@placeholder='Doctor name']", name)
        self.select("//form//select", department)
        self.type("//input[@placeholder='Schedule']", schedule)
        self.click_button("Add doctor")

    def add_department(self, name):
        self.type("//input[@placeholder='New department']", name)
        self.click_button("Add department")

    def remove_department(self, name):
        self.click(f"//tr[td[1][normalize-space()='{name}']]//button[normalize-space()='Remove']")
