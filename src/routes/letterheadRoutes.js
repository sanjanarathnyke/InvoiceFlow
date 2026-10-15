const express = require("express");
const route = express.Router();

const {
    createLetterHead,
    getLetterHeads,
    getLetterHead,
    getLetterHeadByCompany,
    updateLetterHead,
    deleteLetterHead
} = require("../controllers/templateController");

const upload = require("../middleware/upload");

const letterheadUpload = upload.fields([
    { name: "logo", maxCount: 1 },
    { name: "bannerImage", maxCount: 1 }
]);

route.post("/", letterheadUpload, createLetterHead);
route.get("/", getLetterHeads);
route.get("/company/:companyId", getLetterHeadByCompany);
route.get("/:id", getLetterHead);
route.put("/:id", letterheadUpload, updateLetterHead);
route.delete("/:id", deleteLetterHead);

module.exports = route;
