const express = require("express");
const Student = require("../models/Student");
const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const className = req.body.className?.trim();
    const rollNo = Number(req.body.rollNo);
    if (!name || !className || !rollNo || rollNo < 1) {
      return res.status(400).json({ message: "Name, roll number and class are required" });
    }
    const student = await Student.create({ name, rollNo, className });
    return res.status(201).json(student);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This roll number already exists in this class" });
    }
    return res.status(500).json({ message: "Something went wrong while adding the student" });
  }
});
router.get("/", async (req, res) => {
  try {
    const className = req.query.class || req.query.className;
    const filter = className ? { className } : {};
    const students = await Student.find(filter).sort({ className: 1, rollNo: 1 });
    return res.json(students);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong while loading students" });
  }
});
router.put("/:id", async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    if (req.body.name !== undefined) student.name = req.body.name.trim();
    if (req.body.className !== undefined) student.className = req.body.className.trim();
    if (req.body.rollNo !== undefined) student.rollNo = Number(req.body.rollNo);

    if (!student.name || !student.className || !student.rollNo || student.rollNo < 1) {
      return res.status(400).json({ message: "Name, roll number and class are required" });
    }
    await student.save();
    return res.json(student);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "This roll number already exists in this class" });
    }
    return res.status(500).json({ message: "Something went wrong while editing the student" });
  }
});

module.exports = router;