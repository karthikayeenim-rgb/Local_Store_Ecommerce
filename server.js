const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const bcrypt = require("bcryptjs");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// ===============================
// DATABASE CONNECTION
// ===============================

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: process.env.DB_PASSWORD,
    database: "local_store_db"
});

db.connect((err) => {
    if (err) {
        console.log("Database connection failed:", err.message);
    } else {
        console.log("MySQL Connected Successfully!");
    }
});

// ===============================
// HOME PAGE
// ===============================

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ===============================
// GET ALL PRODUCTS
// ===============================

app.get("/api/products", (req, res) => {

    const sql = "SELECT * FROM products";

    db.query(sql, (err, results) => {

        if (err) {
            console.log("Product Error:", err.message);

            return res.status(500).json({
                message: "Unable to fetch products."
            });
        }

        res.json(results);
    });
});

// ===============================
// CUSTOMER REGISTRATION
// ===============================

app.post("/api/register", async (req, res) => {

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({
            message: "Please fill in all fields."
        });
    }

    try {

        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = `
            INSERT INTO users (name, email, password)
            VALUES (?, ?, ?)
        `;

        db.query(
            sql,
            [name, email, hashedPassword],
            (err) => {

                if (err) {

                    if (err.code === "ER_DUP_ENTRY") {
                        return res.status(409).json({
                            message: "Email already registered."
                        });
                    }

                    console.log("Registration Error:", err.message);

                    return res.status(500).json({
                        message: "Registration failed."
                    });
                }

                res.status(201).json({
                    message: "Registration successful! Please login."
                });
            }
        );

    } catch (error) {

        console.log(error.message);

        res.status(500).json({
            message: "Something went wrong."
        });
    }
});

// ===============================
// CUSTOMER LOGIN
// ===============================

app.post("/api/login", (req, res) => {

    const { email, password } = req.body;

    const sql = "SELECT * FROM users WHERE email = ?";

    db.query(sql, [email], async (err, results) => {

        if (err) {
            console.log("Login Error:", err.message);

            return res.status(500).json({
                message: "Login failed."
            });
        }

        if (results.length === 0) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        try {

            const user = results[0];

            const isMatch = await bcrypt.compare(
                password,
                user.password
            );

            if (!isMatch) {
                return res.status(401).json({
                    message: "Invalid email or password."
                });
            }

            res.json({
                message: "Login successful!",

                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                }
            });

        } catch (error) {

            res.status(500).json({
                message: "Login error."
            });
        }
    });
});

// ===============================
// PLACE CUSTOMER ORDER
// ===============================

app.post("/api/orders", (req, res) => {

    const { user_id, items } = req.body;

    if (
        !user_id ||
        !Number.isInteger(Number(user_id)) ||
        Number(user_id) <= 0 ||
        !Array.isArray(items) ||
        items.length === 0
    ) {
        return res.status(400).json({
            message: "Invalid order details."
        });
    }

    // Validate product IDs and quantities
    const productIds = items.map(item => Number(item.id));

    if (
        productIds.some(id => !Number.isInteger(id) || id <= 0) ||
        items.some(item =>
            !Number.isInteger(Number(item.quantity)) ||
            Number(item.quantity) <= 0
        )
    ) {
        return res.status(400).json({
            message: "Invalid product or quantity."
        });
    }

    // Check products
    const sql = `
        SELECT id, price, stock
        FROM products
        WHERE id IN (?)
    `;

    db.query(sql, [productIds], (err, products) => {

        if (err) {
            console.log("Product Check Error:", err.message);

            return res.status(500).json({
                message: "Unable to check products."
            });
        }

        if (products.length !== new Set(productIds).size) {
            return res.status(400).json({
                message: "Some products are unavailable."
            });
        }

        let total = 0;

        for (const item of items) {

            const product = products.find(
                p => p.id === Number(item.id)
            );

            if (!product) {
                return res.status(400).json({
                    message: "Product not found."
                });
            }

            if (product.stock < Number(item.quantity)) {
                return res.status(400).json({
                    message: "Insufficient product stock."
                });
            }

            total += Number(product.price) * Number(item.quantity);
        }

        // Insert order
        const orderSQL = `
            INSERT INTO orders (user_id, total_amount, status)
            VALUES (?, ?, 'Pending')
        `;

        db.query(
            orderSQL,
            [Number(user_id), total],
            (err, result) => {

                if (err) {
                    console.log("Order Insert Error:", err.message);

                    return res.status(500).json({
                        message: "Unable to create order."
                    });
                }

                const orderId = result.insertId;

                // Prepare order items
                const orderItems = items.map(item => {

                    const product = products.find(
                        p => p.id === Number(item.id)
                    );

                    return [
                        orderId,
                        product.id,
                        Number(item.quantity),
                        Number(product.price)
                    ];
                });

                const itemSQL = `
                    INSERT INTO order_items
                    (order_id, product_id, quantity, price)
                    VALUES ?
                `;

                db.query(itemSQL, [orderItems], (err) => {

                    if (err) {
                        console.log("Order Items Error:", err.message);

                        return res.status(500).json({
                            message: "Unable to save order items."
                        });
                    }

                    res.status(201).json({
                        message: "Order placed successfully!",
                        orderId: orderId,
                        total: total
                    });
                });
            }
        );
    });
});

// ===============================
// GET CUSTOMER ORDER HISTORY
// ===============================

app.get("/api/orders/:userId", (req, res) => {

    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({
            message: "Invalid user ID."
        });
    }

    const sql = `
        SELECT
            id,
            total_amount,
            status,
            order_date
        FROM orders
        WHERE user_id = ?
        ORDER BY order_date DESC
    `;

    db.query(sql, [userId], (err, results) => {

        if (err) {
            console.log("Order Fetch Error:", err.message);

            return res.status(500).json({
                message: "Unable to fetch orders."
            });
        }

        console.log("Orders fetched successfully!");

        res.json(results);
    });
});

// ===============================
// START SERVER
// ===============================

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});