# 🔥 ArenaRush — Setup & Run Guide

## WHAT YOU NEED
- Java 17+   → https://adoptium.net
- Node.js 18+ → https://nodejs.org
- MySQL 8+   → https://dev.mysql.com/downloads/mysql
- IntelliJ IDEA ✅ (already have it)

---

## STEP 1 — Update credentials
Open: arenarush/backend/src/main/resources/application.properties

Change these 3 things:
  spring.datasource.password=YOUR_MYSQL_PASSWORD     ← your MySQL password
  razorpay.key.id=YOUR_RAZORPAY_KEY_ID               ← from razorpay.com (free)
  razorpay.key.secret=YOUR_RAZORPAY_KEY_SECRET
  spring.mail.username=YOUR_GMAIL@gmail.com           ← optional, for emails
  spring.mail.password=YOUR_GMAIL_APP_PASSWORD

Get Razorpay keys FREE in 5 min:
  1. Go to https://razorpay.com → Sign up
  2. Dashboard → Settings → API Keys → Generate Test Key
  3. Copy Key ID + Key Secret → paste in application.properties

---

## STEP 2 — Run Backend in IntelliJ

  1. Open IntelliJ IDEA
  2. File → Open → select the "arenarush/backend" folder
  3. Wait for Maven to load (bottom progress bar)
  4. Open: src/main/java/com/arenarush/ArenaRushApplication.java
  5. Click the green ▶ Run button
  6. Wait for console to show:
       ✅ Sports seeded!
       ✅ Admin user created: admin@arenarush.com / admin123
       Started ArenaRushApplication in X seconds

Backend running at: http://localhost:8080

---

## STEP 3 — Run Frontend

Open a NEW terminal and run:

  cd arenarush/frontend
  npm install
  npm start

Browser opens at: http://localhost:3000 🔥

---

## STEP 4 — Test

Login as admin:  admin@arenarush.com / admin123
Or sign up as a new user.

Razorpay test card:
  Card: 4111 1111 1111 1111
  Expiry: any future date
  CVV: any 3 digits
  OTP: 1234

---

## DEFAULT ADMIN
  Email:    admin@arenarush.com
  Password: admin123
