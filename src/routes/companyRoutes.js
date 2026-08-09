const express = require("express");
const route = express.Router();

const {
    createCompany,
    getCompanies,
    getCompany,
    updateCompany
} = require("../controllers/companyController");

const upload = require("../middleware/upload");

route.post("/", upload.single("image"), createCompany);
route.get("/", getCompanies);
route.get("/:id", getCompany);
route.put("/:id", upload.single("image"), updateCompany);

module.exports = route;