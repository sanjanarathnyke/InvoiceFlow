const { Customer } = require("../models");

exports.createCustomer = async (req, res) => {
  try {
    let { userId, name, email, phone, address } = req.body;
    let image = req.body.image;
    if (req.file) {
      image = "/uploads/" + req.file.filename;
    }

    const customer = await Customer.create({
      userId,
      name,
      email,
      phone,
      address,
      image,
    });
    res.status(201).json({
      message: "customer created successfully",
      customer,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.getCustomers = async (req, res) => {
  try {
    const customers = await Customer.findAll();
    res.json(customers);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

exports.getCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByPk(req.params.id);

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    res.json(customer);
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
};

exports.updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByPk(req.params.id);

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    let { name, email, phone, address } = req.body;
    let image = req.body.image;
    if (req.file) {
      image = "/uploads/" + req.file.filename;
    } else if (image === "null" || image === "") {
      image = null;
    }
    
    const updateData = { name, email, phone, address };
    if (req.file || image !== undefined) updateData.image = image;
    
    await customer.update(updateData);

    res.json({
      message: "customer updated successfully",
      customer,
    });
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
};

exports.deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByPk(req.params.id);

    if (!customer) {
      return res.status(404).json({
        message: "Customer not found",
      });
    }

    await customer.destroy();
    res.json({
      message: "customer deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
