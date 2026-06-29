# 🍕 PizzaCraft — Full Stack Pizza Ordering App

A complete full-stack pizza ordering application built with **React**, **Node.js**, **Express**, **MongoDB**, and **Razorpay**.

---

## ✨ Features

### User Side
- ✅ Register / Login with **email verification**
- ✅ **Forgot Password** & Reset via email link
- ✅ Browse pizza varieties on dashboard
- ✅ **Step-by-step Pizza Builder**:
  - Choose from 5 pizza bases
  - Pick from 5 sauces
  - Select cheese type
  - Add veggies & meat toppings
- ✅ **Razorpay payment** integration (test mode)
- ✅ Real-time **order tracking** with status updates
- ✅ Email notifications on every status change

### Admin Side
- ✅ Separate admin login
- ✅ **Inventory Management** — track all pizza ingredients with stock levels
- ✅ Restock items, set alert thresholds
- ✅ **Low stock email alerts** (cron job — daily + hourly during business hours)
- ✅ View & manage all orders
- ✅ Update order status: **Order Received → In Kitchen → Sent to Delivery → Delivered**
- ✅ Customer gets email on every status change

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Auth | JWT, bcryptjs |
| Email | Nodemailer (Gmail SMTP) |
| Payment | Razorpay (Test Mode) |
| Scheduling | node-cron |

---

## 🚀 Setup & Run

### Prerequisites
- Node.js v16+ installed
- MongoDB installed and running locally (`mongod`)
- Git (optional)

---

### Step 1 — Install Dependencies

```bash
cd pizza-app
npm install
npm run install-all
```

---

### Step 2 — Configure Environment Variables

Edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/pizzaapp
JWT_SECRET=your_super_secret_key_here

# Gmail SMTP (use App Password, not your real password)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_digit_app_password
EMAIL_FROM=PizzaCraft <your_email@gmail.com>
ADMIN_EMAIL=admin@pizzaapp.com

# Razorpay Test Keys — get from https://dashboard.razorpay.com
RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxx

CLIENT_URL=http://localhost:3000
STOCK_THRESHOLD=20
```

#### 📧 Setting up Gmail App Password:
1. Go to your Google Account → Security
2. Enable 2-Step Verification
3. Go to Security → App Passwords
4. Generate a password for "Mail" → use that as `EMAIL_PASS`

#### 💳 Setting up Razorpay Test Keys:
1. Create account at https://razorpay.com
2. Go to Dashboard → Settings → API Keys
3. Generate Test Keys and copy to `.env`

> **Note:** If you skip email/Razorpay config, the app still works in local dev mode with dummy payments (a browser confirm dialog simulates payment).

---

### Step 3 — Seed the Database

```bash
npm run seed
```

This creates:
- 🔴 **Admin**: `admin@pizzaapp.com` / `admin123`
- 🟢 **User**: `user@pizzaapp.com` / `user123`
- All pizza ingredients (5 bases, 5 sauces, 5 cheeses, 8 veggies, 4 meats)

---

### Step 4 — Start the App

**Option A — Run both servers together:**
```bash
npm run dev
```

**Option B — Run separately:**
```bash
# Terminal 1 — Backend
npm run dev:backend

# Terminal 2 — Frontend
npm run dev:frontend
```

---

### Step 5 — Open the App

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api

---

## 🧪 Testing the App

### Test Payment Flow (Local Dev without Razorpay):
1. Login as user (`user@pizzaapp.com` / `user123`)
2. Go to "Build Pizza" and complete all steps
3. Click "Pay ₹XXX"
4. A browser dialog will appear — click **OK** to simulate successful payment
5. Order is placed and visible in My Orders

### Test with Real Razorpay Test Keys:
1. Add your Razorpay test keys to `.env`
2. Use Razorpay test card: `4111 1111 1111 1111`, Expiry: any future date, CVV: any 3 digits
3. OTP: `1234` (for test mode)

### Test Admin Features:
1. Login as admin (`admin@pizzaapp.com` / `admin123`)
2. Go to "Manage Orders" → update order status
3. Go to "Inventory" → restock items, add/edit/delete ingredients
4. Low stock alerts fire automatically when stock ≤ threshold

---

## 📁 Project Structure

```
pizza-app/
├── backend/
│   ├── config/         # MongoDB connection
│   ├── controllers/    # Auth, Inventory, Order logic
│   ├── middleware/     # JWT auth middleware
│   ├── models/         # Mongoose schemas (User, Inventory, Order)
│   ├── routes/         # Express routes
│   ├── services/       # Cron jobs (stock alerts)
│   ├── utils/          # Email service
│   ├── seed.js         # Database seeder
│   ├── server.js       # Entry point
│   └── .env            # Environment variables
│
├── frontend/
│   ├── public/         # index.html (includes Razorpay SDK)
│   └── src/
│       ├── context/    # AuthContext (JWT management)
│       ├── pages/
│       │   ├── auth/   # Login, Register, VerifyEmail, ForgotPassword, ResetPassword
│       │   ├── user/   # Dashboard, PizzaBuilder, MyOrders, OrderDetail
│       │   └── admin/  # Dashboard, Inventory, Orders
│       ├── components/ # Sidebar, shared components
│       ├── App.js      # Routes
│       └── index.css   # Global styles
│
└── package.json        # Root scripts
```

---

## 🔧 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/verify-email/:token` | Verify email |
| POST | `/api/auth/forgot-password` | Request reset |
| PUT | `/api/auth/reset-password/:token` | Reset password |
| GET | `/api/auth/me` | Get current user |

### Inventory
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/inventory/ingredients` | User |
| GET | `/api/inventory` | Admin |
| POST | `/api/inventory` | Admin |
| PUT | `/api/inventory/:id` | Admin |
| DELETE | `/api/inventory/:id` | Admin |
| PUT | `/api/inventory/:id/restock` | Admin |

### Orders
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/orders/create-payment` | User |
| POST | `/api/orders/verify-payment` | User |
| GET | `/api/orders/my-orders` | User |
| GET | `/api/orders/:id` | User/Admin |
| GET | `/api/orders/admin/all` | Admin |
| GET | `/api/orders/admin/stats` | Admin |
| PUT | `/api/orders/admin/:id/status` | Admin |

---

## 🎨 Design

- **Color palette**: Crimson red `#e63946`, Dark navy `#1a1a2e`, Warm cream `#fdf8f0`
- **Fonts**: Playfair Display (headings) + Inter (body)
- **UI**: Clean dashboard layout with sidebar navigation, responsive design

---

## 📝 Notes

- Emails are sent via Nodemailer — configure SMTP to enable
- Razorpay is in **test mode** — no real charges
- If Razorpay keys are not set, app falls back to a **dummy payment dialog**
- Stock alerts fire via cron: daily at 8 AM + hourly 9 AM–9 PM
- Order status polling refreshes every 15 seconds in the user's order page
