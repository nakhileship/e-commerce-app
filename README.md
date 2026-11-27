# Mini E-Commerce App

A mini e-commerce application built with Node.js, Express, MySQL, Sequelize, React, Vite, and Tailwind CSS.

---

## Setup Steps

### 1. Create MySQL Database
Ensure MySQL is running, then create the database:
```sql
CREATE DATABASE IF NOT EXISTS ecommerce_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

---

### 2. Configure Environment Files
Copy `.env.example` to `.env` in both folders and set your MySQL credentials:

**Server (`server/.env`):**
```bash
cp server/.env.example server/.env
```
Ensure `DB_USER` and `DB_PASSWORD` in `server/.env` match your local MySQL installation.

**Client (`client/.env`):**
```bash
cp client/.env.example client/.env
```

---

### 3. Install Dependencies

**Server:**
```bash
cd server
npm install
```

**Client:**
```bash
cd client
npm install
```

---

### 4. Seed the Database
Run the seed script from the `server` directory to create the admin account, categories, and initial products:
```bash
cd server
node seed.js
```

**Default Credentials:**
- Admin: `admin@test.com` / `Admin@123`
- Role: `admin`

---

### 5. Run Server and Client

**Start Server (Port 5000):**
```bash
cd server
npm start
```
*(or `npm run dev` for auto-reloading)*

**Start Client (Port 5173):**
```bash
cd client
npm run dev
```

Open your browser at `http://localhost:5173`.
