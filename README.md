# 🛍️ Local Store – E-commerce Website

A full-stack e-commerce website that allows users to browse products, register, log in, manage their shopping cart, and place orders.

## 🚀 Technologies Used

- HTML
- CSS
- JavaScript
- Node.js
- Express.js
- MySQL

## ✨ Features

- User Registration and Login
- Secure Password Hashing using bcrypt
- Product Listing
- Shopping Cart
- Add and Remove Products
- Increase and Decrease Product Quantity
- Stock Validation
- Order Placement
- My Orders / Order History
- MySQL Database Integration

## 📁 Project Structure

```text
Local_Store_Ecommerce/
│
├── public/
│   ├── index.html
│   ├── products.html
│   ├── cart.html
│   ├── login.html
│   ├── register.html
│   ├── orders.html
│   ├── logout.html
│   ├── script.js
│   └── style.css
│
├── server.js
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/karthikayeenim-rgb/Local_Store_Ecommerce.git
```

### 2. Open the project folder

```bash
cd Local_Store_Ecommerce
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure MySQL

Create a MySQL database named:

```sql
CREATE DATABASE local_store_db;
```

Create a `.env` file in the project root and add your own MySQL password:

```env
DB_PASSWORD=your_mysql_password
```

Make sure your MySQL database contains the required tables: `products`, `users`, `orders`, and `order_items`.

### 5. Start the application

```bash
npm start
```

Open your browser:

```text
http://localhost:3000
```

## 🗄️ Database

MySQL is used to store:

- User details
- Product information
- Order details
- Order items

## 👩‍💻 Author

**Karthikayeeni M**

## 🔗 GitHub Repository

https://github.com/karthikayeenim-rgb/Local_Store_Ecommerce

---

⭐ Thank you for checking out my project!
