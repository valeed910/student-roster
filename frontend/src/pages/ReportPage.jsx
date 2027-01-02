import { useState } from "react";
import { apiGet } from "../services/api";

const getCurrentMonth = () => {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  return `${month}-${today.getFullYear()}`;
};
function ReportPage() {
  const [className, setClassName] = useState("");
  const [month, setMonth] = useState(getCurrentMonth());
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const loadReport = async () => {
    setError("");
    setReport(null);
    if (!className.trim() || !month.trim()) {
      setError("Please enter class and month first");
      return;
    }
    try {
      const data = await apiGet(
        `/reports/attendance?class=${encodeURIComponent(className.trim())}&month=${month.trim()}`
      );
      setReport(data);
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <div>
      <h2>Monthly Report</h2>
      {error && <p className="message error">{error}</p>}
      <div className="card form-row">
        <input
          placeholder="Class, like 12"
          value={className}
          onChange={(event) => setClassName(event.target.value)}
        />
        <input
          placeholder="MM-YYYY"
          value={month}
          onChange={(event) => setMonth(event.target.value)}
        />
        <button type="button" onClick={loadReport}>
          Show Report
        </button>
      </div>
      {report && (
        <>
          <div className="card">
            <p>
              Class <strong>{report.className}</strong> · Month{" "}
              <strong>{report.month}</strong> · Working days:{" "}
              <strong>{report.workingDays}</strong>
            </p>
            {report.students.length === 0 ? (
              <p>No students found in this class.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Roll No</th>
                    <th>Name</th>
                    <th>Present</th>
                    <th>Absent</th>
                    <th>Percentage</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {report.students.map((student) => (
                    <tr key={student.studentId}>
                      <td>{student.rollNo}</td>
                      <td>{student.name}</td>
                      <td>{student.presentDays}</td>
                      <td>{student.absentDays}</td>
                      <td className={student.below75 ? "below-75" : ""}>
                        {student.percentage}%
                      </td>
                      <td className={student.below75 ? "below-75" : ""}>
                        {student.below75 ? "Below 75%" : "OK"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <div className="card">
            <h3>Shortage List (Below 75%)</h3>
            {report.shortageStudents.length === 0 ? (
              <p>No student is below 75%. Good attendance.</p>
            ) : (
              <ul>
                {report.shortageStudents.map((student) => (
                  <li key={student.studentId} className="below-75">
                    Roll {student.rollNo} — {student.name} ({student.percentage}%)
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default ReportPage;