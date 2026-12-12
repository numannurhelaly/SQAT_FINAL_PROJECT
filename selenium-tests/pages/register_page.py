from .base_page import BasePage


class RegisterPage(BasePage):
    def load(self):
        return self.open("/register")

    def register(self, name, phone, email, address, password, confirm=None):
        for label, value in [("Full name", name), ("Phone number", phone), ("Email address", email),
                             ("Address", address), ("Password", password), ("Confirm password", confirm if confirm is not None else password)]:
            self.type(self.field(label, "input"), value)
        self.click_button("Create account")
