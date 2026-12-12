from .base_page import BasePage


class LoginPage(BasePage):
    def load(self):
        return self.open("/login")

    def login(self, email, password):
        self.type(self.field("Email address", "input"), email)
        self.type(self.field("Password", "input"), password)
        self.click_button("Sign in")

    def login_as(self, user):
        self.load()
        self.login(user["email"], user["password"])
        self.wait().until(lambda d: "/login" not in d.current_url)

    def logout(self):
        self.link("Logout")
