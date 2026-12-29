const express = require("express");
const Holiday = require("../models/Holiday");
const { isValidDate, parseDate } = require("../utils/dateHelper");
const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { date } = req.body;
    const name = req.body.name?.trim();
    if (!date || !name) {
      return res.status(400).json({ message: "Holiday date and name are required" });
    }
    if (!isValidDate(date)) {
      return res.status(400).json({ message: "Date must be a valid date in DD-MM-YYYY format" });
    }
    const holiday = await Holiday.create({ date, name });
    return res.status(201).json(holiday);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "A holiday already exists on this date" });
    }
    return res.status(500).json({ message: "Something went wrong while adding the holiday" });
  }
});
router.get("/", async (req, res) => {
  try {
    const holidays = await Holiday.find();
    holidays.sort((a, b) => parseDate(a.date) - parseDate(b.date));
    return res.json(holidays);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong while loading holidays" });
  }
});
router.delete("/:id", async (req, res) => {
  try {
    const holiday = await Holiday.findByIdAndDelete(req.params.id);
    if (!holiday) {
      return res.status(404).json({ message: "Holiday not found" });
    }
    return res.json({ message: "Holiday removed" });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong while removing the holiday" });
  }
});

module.exports = router;