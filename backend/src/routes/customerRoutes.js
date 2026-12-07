const express = require("express");
const router = express.Router();

const {
  createCustomer,
  getCustomers,
  getCustomer,
  updateCustomer,
  deleteCustomer,
} = require("../controllers/customerController");

const upload = require("../middleware/upload");

router.post("/", upload.single("image"), createCustomer);
router.get("/", getCustomers);
router.get("/:id", getCustomer);
router.put("/:id", upload.single("image"), updateCustomer);
router.delete("/:id", deleteCustomer);

module.exports = router;
