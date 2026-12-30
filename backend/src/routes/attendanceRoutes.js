const express = require("express");
const mongoose = require("mongoose");
const Attendance = require("../models/Attendance");
const Student = require("../models/Student");
const Holiday = require("../models/Holiday");
const { isValidDate, parseDate, getToday, isSunday } = require("../utils/dateHelper");
const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const className = (req.body.className || req.body.class || "").trim();
    const { date, records } = req.body;
    if (!className || !date || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ message: "Class, date and attendance records are required" });
    }
    if (!isValidDate(date)) {
      return res.status(400).json({ message: "Date must be a valid date in DD-MM-YYYY format" });
    }
    if (parseDate(date) > parseDate(getToday())) {
      return res.status(400).json({ message: "Attendance cannot be marked for a future date" });
    }
    if (isSunday(date)) {
      return res.status(400).json({ message: "Attendance cannot be marked on a Sunday" });
    }
    const holiday = await Holiday.findOne({ date });
    if (holiday) {
      return res.status(400).json({ message: `Attendance cannot be marked on a holiday (${holiday.name})` });
    }
    const studentIds = [];
    for (const record of records) {
      if (!mongoose.Types.ObjectId.isValid(record.studentId)) {
        return res.status(400).json({ message: "One or more student ids are invalid" });
      }
      if (!["present", "absent"].includes(record.status)) {
        return res.status(400).json({ message: "Status must be present or absent" });
      }
      if (studentIds.includes(record.studentId)) {
        return res.status(400).json({ message: "The same student appears twice in this list" });
      }
      studentIds.push(record.studentId);
    }
    const students = await Student.find({ _id: { $in: studentIds } });
    if (students.length !== studentIds.length) {
      return res.status(400).json({ message: "One or more students were not found" });
    }
    const wrongClassStudent = students.find((student) => student.className !== className);
    if (wrongClassStudent) {
      return res.status(400).json({
        message: `${wrongClassStudent.name} does not belong to class ${className}`,
      });
    }
    const existingCount = await Attendance.countDocuments({
      student: { $in: studentIds },
      date,
    });
    if (existingCount > 0) {
      return res.status(409).json({
        message: "Attendance is already marked for this class on this date",
      });
    }
    const now = new Date();
    const operations = records.map((record) => ({
      insertOne: {
        document: {
          student: record.studentId,
          date,
          status: record.status,
          editReason: "",
          createdAt: now,
          updatedAt: now,
        },
      },
    }));
    await Attendance.bulkWrite(operations);
    return res.status(201).json({
      message: "Attendance saved successfully",
      className,
      date,
      totalStudents: records.length,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Attendance is already marked for this date" });
    }
    return res.status(500).json({ message: "Something went wrong while saving attendance" });
  }
});
router.get("/", async (req, res) => {
  try {
    const className = req.query.class || req.query.className;
    const { date } = req.query;
    if (!className || !date) {
      return res.status(400).json({ message: "Class and date are required" });
    }
    if (!isValidDate(date)) {
      return res.status(400).json({ message: "Date must be a valid date in DD-MM-YYYY format" });
    }
    const students = await Student.find({ className }).sort({ rollNo: 1 });
    const records = await Attendance.find({
      student: { $in: students.map((student) => student._id) },
      date,
    });
    const result = students.map((student) => {
      const record = records.find(
        (item) => item.student.toString() === student._id.toString()
      );
      return {
        attendanceId: record ? record._id : null,
        studentId: student._id,
        name: student.name,
        rollNo: student.rollNo,
        className: student.className,
        date,
        status: record ? record.status : null,
      };
    });
    return res.json(result);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong while loading attendance" });
  }
});
router.patch("/:id", async (req, res) => {
  try {
    const { status, adminOverride } = req.body;
    const reason = req.body.reason?.trim();
    if (!["present", "absent"].includes(status)) {
      return res.status(400).json({ message: "Status must be present or absent" });
    }
    const attendance = await Attendance.findById(req.params.id);
    if (!attendance) {
      return res.status(404).json({ message: "Attendance record not found" });
    }
    const ageInDays = Math.floor(
      (parseDate(getToday()) - parseDate(attendance.date)) / (1000 * 60 * 60 * 24)
    );
    if (ageInDays > 7 && !(adminOverride === true && reason)) {
      return res.status(403).json({
        message:
          "Attendance older than 7 days can only be edited with an admin override and a reason",
      });
    }
    attendance.status = status;
    if (adminOverride === true && reason) {
      attendance.editReason = reason;
    }
    await attendance.save();
    return res.json(attendance);
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong while editing attendance" });
  }
});

module.exports = router;