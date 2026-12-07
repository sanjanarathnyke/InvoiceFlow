const express = require("express");
const path = require("path");

const app = express();

// CORS middleware
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

app.use(express.json());

// Serve frontend static files
app.use(express.static(path.join(__dirname, "../public")));

const userRoutes = require("./routes/userRoutes");
const companyRoutes = require("./routes/companyRoutes");
const customerRoutes = require("./routes/customerRoutes");
const productRoutes = require("./routes/productRoutes");
const invoiceRoutes = require("./routes/invoiceRoutes");
const invoiceItemRoutes = require("./routes/invoiceItemRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const letterheadRoutes = require("./routes/letterheadRoutes");

app.use("/api/users", userRoutes);
app.use("/api/companies",companyRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/products", productRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/invoice-items", invoiceItemRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/letterheads", letterheadRoutes);

// Redirect root requests to the Next.js frontend
app.get("/", (req, res) => {
  res.redirect(process.env.FRONTEND_URL || "http://localhost:3001");
});

module.exports = app;