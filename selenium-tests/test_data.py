import os

BASE_URL = os.getenv("BASE_URL", "http://localhost:3000")   # Next.js frontend
API_URL = os.getenv("API_URL", "http://localhost:4000")     # NestJS backend

PATIENT = {"email": "numan@gmail.com", "password": "12345678", "name": "Numan"}
ADMIN = {"email": "admin@gmail.com", "password": "12345678"}
DOCTOR = "Dr. Tanvir Ahmed"
SLOTS = ["09:00", "09:30", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"]
