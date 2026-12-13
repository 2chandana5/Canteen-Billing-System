
const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// File used to store orders
const ordersFile = path.join(__dirname, "orders.json");

// Create orders.json if it does not exist
if (!fs.existsSync(ordersFile)) {
    fs.writeFileSync(ordersFile, JSON.stringify([], null, 2));
}

// Read saved orders
function getOrders() {
    return JSON.parse(fs.readFileSync(ordersFile, "utf8"));
}

// Save orders
function saveOrders(orders) {
    fs.writeFileSync(ordersFile, JSON.stringify(orders, null, 2));
}

// Health check API
app.get("/api/health", (req, res) => {
    res.json({
        message: "Canteen Billing System is running!"
    });
});

// Create a new order
app.post("/api/orders", (req, res) => {

    const {
        studentName,
        biryaniQuantity,
        dosaQuantity,
        teaQuantity
    } = req.body;

    // Validate student name
    if (typeof studentName !== "string" || studentName.trim() === "") {
        return res.status(400).json({
            message: "Student name is required"
        });
    }

    // Validate quantities
    const quantities = [
        biryaniQuantity,
        dosaQuantity,
        teaQuantity
    ];

    const invalidQuantity = quantities.some(quantity =>
        typeof quantity !== "number" ||
        !Number.isInteger(quantity) ||
        quantity < 0
    );

    if (invalidQuantity) {
        return res.status(400).json({
            message: "Quantities must be non-negative whole numbers"
        });
    }

    // Calculate individual item totals
    const biryaniTotal = biryaniQuantity * 120;
    const dosaTotal = dosaQuantity * 60;
    const teaTotal = teaQuantity * 15;

    // Calculate subtotal
    const subtotal =
        biryaniTotal + dosaTotal + teaTotal;

    // Calculate GST
    const gst = Number((subtotal * 0.05).toFixed(2));

    // Calculate final total
    const total = Number((subtotal + gst).toFixed(2));

    // Read existing orders
    const orders = getOrders();

    // Generate short Order ID
    const orderId = "ORD-" + (1001 + orders.length);

    // Create order object
    const newOrder = {
        orderId,
        studentName: studentName.trim(),
        biryaniQuantity,
        dosaQuantity,
        teaQuantity,
        biryaniTotal,
        dosaTotal,
        teaTotal,
        subtotal,
        gst,
        total,
        orderDate: new Date().toISOString()
    };

    // Save new order
    orders.push(newOrder);
    saveOrders(orders);

    // Send response
    res.status(201).json({
        message: "Order saved successfully!",
        order: newOrder
    });
});

// Retrieve all orders
app.get("/api/orders", (req, res) => {
    res.json(getOrders());
});

// Retrieve one order using Order ID
app.get("/api/orders/:orderId", (req, res) => {

    const orders = getOrders();

    const order = orders.find(
        item => item.orderId === req.params.orderId
    );

    if (!order) {
        return res.status(404).json({
            message: "Order not found"
        });
    }

    res.json(order);
});

// Display bill page
app.get("/bill", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "bill.html"));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
