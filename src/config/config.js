require("dotenv").config();

const shared = {
  username: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || null,
  database: process.env.DB_NAME || "invoiceflow",
  host: process.env.DB_HOST || "127.0.0.1",
  dialect: process.env.DB_DIALECT || "mysql",
};

module.exports = {
  development: { ...shared },
  test: { ...shared },
  production: { ...shared },
};
