import { useState } from "react";
import { apiGet, apiPatch, apiPost } from "../services/api";

const getToday = () => {
  const today = new Date();
  const day = String(today.getDate()).padStart(2, "0");
  const month = String(today.getMonth() + 1).padStart(2, "0");
  return `${day}-${month}-${today.getFullYear()}`;
};

function AttendancePage() {
  const [className, setClassName] = useState("");
  const [date, setDate] = useState(getToday());
  const [records, setRecords] = useState([]);
  const [loadedClass, setLoadedClass] = useState("");
  const [loadedDate, setLoadedDate] = useState("");
  const [adminOverride, setAdminOverride] = useState(false);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const alreadyMarked = records.some((record) => record.attendanceId);
  const loadAttendance = async () => {
    setMessage("");
    setError("");
    if (!className.trim() || !date.trim()) {
      setError("Please enter class and date first");
      return;
    }
    try {
      const data = await apiGet(
        `/attendance?class=${encodeURIComponent(className.trim())}&date=${date.trim()}`
      );
      setRecords(
        data.map((record) => ({
          ...record,
          status: record.status || "present",
          originalStatus: record.status,
        }))
      );
      setLoadedClass(className.trim());
      setLoadedDate(date.trim());
      if (data.length === 0) {
        setError("No students found in this class");
      }
    } catch (err) {
      setError(err.message);
    }
  };
  const changeStatus = (studentId, status) => {
    setRecords(
      records.map((record) =>
        record.studentId === studentId ? { ...record, status } : record
      )
    );
  };
  const markAll = (status) => {
    setRecords(records.map((record) => ({ ...record, status })));
  };
  const saveAttendance = async () => {
    setMessage("");
    setError("");
    if (className.trim() !== loadedClass || date.trim() !== loadedDate) {
      setError("Class or date changed. Please load students again first.");
      return;
    }
    setSaving(true);
    try {
      if (alreadyMarked) {
        // Edit mode: update only the students whose status changed.
        const changedRecords = records.filter(
          (record) => record.attendanceId && record.status !== record.originalStatus
        );
        if (changedRecords.length === 0) {
          setMessage("No changes to save");
          return;
        }
        for (const record of changedRecords) {
          await apiPatch(`/attendance/${record.attendanceId}`, {
            status: record.status,
            adminOverride,
            reason: reason.trim(),
          });
        }
        setMessage("Attendance updated successfully");
      } else {
        await apiPost("/attendance", {
          className: loadedClass,
          date: loadedDate,
          records: records.map((record) => ({
            studentId: record.studentId,
            status: record.status,
          })),
        });
        setMessage("Attendance saved successfully");
      }
      await loadAttendance();
    } catch (err) {
      // Backend messages like future date, Sunday or holiday show here.
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };
  return (
    <div>
      <h2>Mark Attendance</h2>
      {message && <p className="message success">{message}</p>}
      {error && <p className="message error">{error}</p>}
      <div className="card form-row">
        <input
          placeholder="Class, like 12"
          value={className}
          onChange={(event) => setClassName(event.target.value)}
        />
        <input
          placeholder="DD-MM-YYYY"
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
        <button type="button" onClick={loadAttendance}>
          Load Students
        </button>
      </div>
      {records.length > 0 && (
        <div className="card">
          {alreadyMarked && (
            <p>
              Attendance is already marked for this date. Change a status and
              save to edit it. For dates older than 7 days, tick admin
              override and write a reason.
            </p>
          )}
          <div className="form-row" style={{ marginBottom: "12px" }}>
            <button type="button" className="secondary" onClick={() => markAll("present")}>
              Mark All Present
            </button>
            <button type="button" className="secondary" onClick={() => markAll("absent")}>
              Mark All Absent
            </button>
          </div>
          <table>
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Name</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.studentId}>
                  <td>{record.rollNo}</td>
                  <td>{record.name}</td>
                  <td>
                    <select
                      value={record.status}
                      onChange={(event) => changeStatus(record.studentId, event.target.value)}
                    >
                      <option value="present">Present</option>
                      <option value="absent">Absent</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {alreadyMarked && (
            <div className="form-row" style={{ marginTop: "16px" }}>
              <label>
                <input
                  type="checkbox"
                  checked={adminOverride}
                  onChange={(event) => setAdminOverride(event.target.checked)}
                />{" "}
                Admin override
              </label>
              <input
                placeholder="Reason for editing old attendance"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </div>
          )}
          <button
            type="button"
            style={{ marginTop: "16px" }}
            onClick={saveAttendance}
            disabled={saving}
          >
            {saving ? "Saving..." : alreadyMarked ? "Save Changes" : "Save Attendance"}
          </button>
        </div>
      )}
    </div>
  );
}

export default AttendancePage;