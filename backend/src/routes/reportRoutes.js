const express = require("express");
const Student = require("../models/Student");
const Holiday = require("../models/Holiday");
const { getToday, isSunday } = require("../utils/dateHelper");
const router = express.Router();
const formatDate = (day, month, year) => {
  const dd = String(day).padStart(2, "0");
  const mm = String(month).padStart(2, "0");
  return `${dd}-${mm}-${year}`;
};
const getWorkingDays = (month, year, holidayDates) => {
  const [todayDay, todayMonth, todayYear] = getToday().split("-").map(Number);
  let lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (year === todayYear && month === todayMonth) {
    lastDay = todayDay;
  }
  if (year > todayYear || (year === todayYear && month > todayMonth)) {
    return [];
  }
  const workingDays = [];
  for (let day = 1; day <= lastDay; day += 1) {
    const date = formatDate(day, month, year);
    if (!isSunday(date) && !holidayDates.includes(date)) {
      workingDays.push(date);
    }
  }
  return workingDays;
};
router.get("/attendance", async (req, res) => {
  try {
    const className = req.query.class || req.query.className;
    const { month } = req.query;
    if (!className || !month) {
      return res.status(400).json({ message: "Class and month are required" });
    }
    if (!/^(0[1-9]|1[0-2])-\d{4}$/.test(month)) {
      return res.status(400).json({ message: "Month must be in MM-YYYY format, like 12-2026" });
    }
    const [monthNumber, year] = month.split("-").map(Number);
    const holidays = await Holiday.find({ date: { $regex: `-${month}$` } });
    const holidayDates = holidays.map((holiday) => holiday.date);
    const workingDays = getWorkingDays(monthNumber, year, holidayDates);
    const totalWorkingDays = workingDays.length;
    const students = await Student.aggregate([
      { $match: { className } },
      {
        $lookup: {
          from: "attendances",
          let: { studentId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$student", "$$studentId"] },
                    { $in: ["$date", workingDays] },
                  ],
                },
              },
            },
            {
              $group: {
                _id: null,
                presentDays: {
                  $sum: { $cond: [{ $eq: ["$status", "present"] }, 1, 0] },
                },
                absentDays: {
                  $sum: { $cond: [{ $eq: ["$status", "absent"] }, 1, 0] },
                },
              },
            },
          ],
          as: "attendanceSummary",
        },
      },
      {
        $project: {
          _id: 0,
          studentId: "$_id",
          name: 1,
          rollNo: 1,
          className: 1,
          presentDays: {
            $ifNull: [{ $arrayElemAt: ["$attendanceSummary.presentDays", 0] }, 0],
          },
          absentDays: {
            $ifNull: [{ $arrayElemAt: ["$attendanceSummary.absentDays", 0] }, 0],
          },
          workingDays: totalWorkingDays,
          percentage: {
            $cond: [
              { $eq: [totalWorkingDays, 0] },
              0,
              {
                $round: [
                  {
                    $multiply: [
                      {
                        $divide: [
                          {
                            $ifNull: [
                              { $arrayElemAt: ["$attendanceSummary.presentDays", 0] },
                              0,
                            ],
                          },
                          totalWorkingDays,
                        ],
                      },
                      100,
                    ],
                  },
                  2,
                ],
              },
            ],
          },
        },
      },
      {
        $addFields: {
          below75: {
            $and: [{ $gt: [totalWorkingDays, 0] }, { $lt: ["$percentage", 75] }],
          },
        },
      },
      { $sort: { percentage: 1, rollNo: 1 } },
    ]);
    return res.json({
      className,
      month,
      workingDays: totalWorkingDays,
      students,
      shortageStudents: students.filter((student) => student.below75),
    });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong while making the report" });
  }
});

module.exports = router;