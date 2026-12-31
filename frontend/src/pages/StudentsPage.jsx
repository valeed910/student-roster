import { useEffect, useState } from "react";
import { apiGet, apiPost, apiPut } from "../services/api";

const emptyForm = { name: "", rollNo: "", className: "" };
function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [classFilter, setClassFilter] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const loadStudents = async (className) => {
    try {
      const query = className ? `?class=${encodeURIComponent(className)}` : "";
      const data = await apiGet(`/students${query}`);
      setStudents(data);
    } catch (err) {
      setError(err.message);
    }
  };
  useEffect(() => {
    const loadFirstTime = async () => {
      try {
        const data = await apiGet("/students");
        setStudents(data);
      } catch (err) {
        setError(err.message);
      }
    };
    loadFirstTime();
  }, []);
  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };
  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    const studentData = {
      name: form.name.trim(),
      rollNo: Number(form.rollNo),
      className: form.className.trim(),
    };
    try {
      if (editingId) {
        await apiPut(`/students/${editingId}`, studentData);
        setMessage("Student updated successfully");
      } else {
        await apiPost("/students", studentData);
        setMessage("Student added successfully");
      }
      setForm(emptyForm);
      setEditingId(null);
      setClassFilter(studentData.className);
      loadStudents(studentData.className);
    } catch (err) {
      // Backend messages like the duplicate roll number 409 show here.
      setError(err.message);
    }
  };
  const startEditing = (student) => {
    setEditingId(student._id);
    setForm({
      name: student.name,
      rollNo: student.rollNo,
      className: student.className,
    });
    setMessage("");
    setError("");
  };
  const cancelEditing = () => {
    setEditingId(null);
    setForm(emptyForm);
  };
  return (
    <div>
      <h2>Students</h2>
      {message && <p className="message success">{message}</p>}
      {error && <p className="message error">{error}</p>}
      <form className="card form-row" onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Student name"
          value={form.name}
          onChange={handleChange}
          required
        />
        <input
          name="rollNo"
          type="number"
          min="1"
          placeholder="Roll number"
          value={form.rollNo}
          onChange={handleChange}
          required
        />
        <input
          name="className"
          placeholder="Class, like 10-A"
          value={form.className}
          onChange={handleChange}
          required
        />
        <button type="submit">{editingId ? "Save Changes" : "Add Student"}</button>
        {editingId && (
          <button type="button" className="secondary" onClick={cancelEditing}>
            Cancel
          </button>
        )}
      </form>
      <div className="card form-row">
        <input
          placeholder="Filter by class, like 10-A"
          value={classFilter}
          onChange={(event) => setClassFilter(event.target.value)}
        />
        <button type="button" onClick={() => loadStudents(classFilter.trim())}>
          Show Students
        </button>
        <button
          type="button"
          className="secondary"
          onClick={() => {
            setClassFilter("");
            loadStudents("");
          }}
        >
          Show All
        </button>
      </div>
      <div className="card">
        {students.length === 0 ? (
          <p>No students found. Add the first student above.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Name</th>
                <th>Class</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student._id}>
                  <td>{student.rollNo}</td>
                  <td>{student.name}</td>
                  <td>{student.className}</td>
                  <td>
                    <button type="button" onClick={() => startEditing(student)}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default StudentsPage;