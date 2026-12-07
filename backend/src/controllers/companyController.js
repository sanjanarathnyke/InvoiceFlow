const { Company } = require("../models");

// Create Company
exports.createCompany = async (req, res) => {
  try {
    let { userId, name, address, phone, mobileNumber, email, taxNumber } = req.body;
    let image = req.body.image;
    if (req.file) {
      image = "/uploads/" + req.file.filename;
    }
    const company = await Company.create({
      userId,
      name,
      address,
      phone,
      mobileNumber,
      email,
      taxNumber,
      image,
    });
    res.status(201).json({ message: "Company created", company });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get All Companies
exports.getCompanies = async (req, res) => {
  try {
    const companies = await Company.findAll();
    res.json(companies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get Single Company
exports.getCompany = async (req, res) => {
  try {
    const company = await Company.findByPk(req.params.id);
    if (!company) return res.status(404).json({ message: "Company not found" });
    res.json(company);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update Company
exports.updateCompany = async (req, res) => {
  try {
    const company = await Company.findByPk(req.params.id);
    if (!company) return res.status(404).json({ message: "Company not found" });
    let { name, address, phone, mobileNumber, email, taxNumber } = req.body;
    let image = req.body.image;
    if (req.file) {
      image = "/uploads/" + req.file.filename;
    } else if (image === "null" || image === "") {
        image = null;
    }
    const updateData = { name, address, phone, mobileNumber, email, taxNumber };
    if (req.file || image !== undefined) updateData.image = image;
    
    await company.update(updateData);
    res.json({ message: "Company updated", company });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Delete Company
exports.deleteCompany = async (req, res) => {
  try {
    const company = await Company.findByPk(req.params.id);
    if (!company) return res.status(404).json({ message: "Company not found" });
    await company.destroy();
    res.json({ message: "Company deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
