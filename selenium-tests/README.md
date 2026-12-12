# MediBook automated tests (Selenium, Python, pytest, Page Object Model)

1. Start the backend (port 4000) and the frontend (port 3000) of MediBook with the sample data.
2. Install: `pip install -r requirements.txt`  (Google Chrome must be installed)
3. Run all tests: `pytest`      Headless: `HEADLESS=1 pytest`      One test: `pytest -k fr_18`
4. The report is saved as `report.html`. Use its results to fill Actual Results and Status in Section 7.

`pages/` holds the page classes, `tests/` holds the 30 tests (test_fr_01 ... test_fr_30 match FR_1 ... FR_30 of the test plan).
Other addresses: set BASE_URL and API_URL environment variables.
