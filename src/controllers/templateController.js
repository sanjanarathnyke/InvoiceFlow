const { Letterhead, Company } = require("../models");

const bool = (v) => v === true || v === "true" || v === 1 || v === "1";

exports.createLetterHead = async (req, res) => {
  try {
    const {
      userId,
      companyId,
      tagline,
      primaryColor,
      secondaryColor,
      layout,
      showLogo,
      showTaxNumber,
      footerText,
      termsText,
      bankName,
      bankAccountName,
      bankAccountNumber,
      bankIBAN,
      bankSWIFT,
      showBankDetails,
    } = req.body;

    let logo = req.body.logo || null;
    let bannerImage = req.body.bannerImage || null;
    if (req.files?.logo) logo = "/uploads/" + req.files.logo[0].filename;
    if (req.files?.bannerImage) bannerImage = "/uploads/" + req.files.bannerImage[0].filename;

    const letterhead = await Letterhead.create({
      userId,
      companyId,
      logo,
      bannerImage,
      tagline,
      primaryColor,
      secondaryColor,
      layout,
      showLogo: bool(showLogo),
      showTaxNumber: bool(showTaxNumber),
      footerText,
      termsText,
      bankName,
      bankAccountName,
      bankAccountNumber,
      bankIBAN,
      bankSWIFT,
      showBankDetails: bool(showBankDetails),
    });
    res.status(201).json({ message: "letter head created", letterhead });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getLetterHeads = async (req, res) => {
  try {
    const letterheads = await Letterhead.findAll({
      include: [{ model: Company, attributes: ["id", "name", "image"] }],
      order: [["id", "DESC"]],
    });
    res.json(letterheads);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getLetterHead = async (req, res) => {
  try {
    const letterhead = await Letterhead.findByPk(req.params.id);
    if (!letterhead) return res.status(404).json({ message: "letter head not found" });
    res.json(letterhead);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getLetterHeadByCompany = async (req, res) => {
  try {
    const letterhead = await Letterhead.findOne({ where: { companyId: req.params.companyId } });
    if (!letterhead) return res.status(404).json({ message: "letter head not found" });
    res.json(letterhead);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateLetterHead = async (req, res) => {
  try {
    const letterhead = await Letterhead.findByPk(req.params.id);
    if (!letterhead) return res.status(404).json({ message: "letter head not found" });

    const {
      tagline,
      primaryColor,
      secondaryColor,
      layout,
      showLogo,
      showTaxNumber,
      footerText,
      termsText,
      bankName,
      bankAccountName,
      bankAccountNumber,
      bankIBAN,
      bankSWIFT,
      showBankDetails,
    } = req.body;

    const updateData = {
      tagline,
      primaryColor,
      secondaryColor,
      layout,
      showLogo: bool(showLogo),
      showTaxNumber: bool(showTaxNumber),
      footerText,
      termsText,
      bankName,
      bankAccountName,
      bankAccountNumber,
      bankIBAN,
      bankSWIFT,
      showBankDetails: bool(showBankDetails),
    };

    if (req.files?.logo) updateData.logo = "/uploads/" + req.files.logo[0].filename;
    if (req.files?.bannerImage) updateData.bannerImage = "/uploads/" + req.files.bannerImage[0].filename;

    await letterhead.update(updateData);
    res.json({ message: "letter head updated", letterhead });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteLetterHead = async (req, res) => {
  try {
    const letterhead = await Letterhead.findByPk(req.params.id);
    if (!letterhead) return res.status(404).json({ message: "letter head not found" });
    await letterhead.destroy();
    res.json({ message: "letter head deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};