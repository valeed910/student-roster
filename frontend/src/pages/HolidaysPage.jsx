import { useEffect, useState } from "react";
import { apiDelete, apiGet, apiPost } from "../services/api";

function HolidaysPage() {
  const [holidays, setHolidays] = useState([]);
  const [form, setForm] = useState({ date: "", name: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const loadHolidays = async () => {
    try {
      const data = await apiGet("/holidays");
      setHolidays(data);
    } catch (err) {
      setError(err.message);
    }
  };
  useEffect(() => {
    const loadFirstTime = async () => {
      try {
        const data = await apiGet("/holidays");
        setHolidays(data);
      } catch (err) {
        setError(err.message);
      }
    };
    loadFirstTime();
  }, []);
  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };
  const addHoliday = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    try {
      await apiPost("/holidays", {
        date: form.date.trim(),
        name: form.name.trim(),
      });
      setMessage("Holiday added successfully");
      setForm({ date: "", name: "" });
      loadHolidays();
    } catch (err) {
      setError(err.message);
    }
  };
  const deleteHoliday = async (id) => {
    setMessage("");
    setError("");
    try {
      await apiDelete(`/holidays/${id}`);
      setMessage("Holiday deleted successfully");
      loadHolidays();
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <div>
      <h2>Holidays</h2>
      {message && <p className="message success">{message}</p>}
      {error && <p className="message error">{error}</p>}
      <form className="card form-row" onSubmit={addHoliday}>
        <input
          name="date"
          placeholder="DD-MM-YYYY"
          value={form.date}
          onChange={handleChange}
          required
        />
        <input
          name="name"
          placeholder="Holiday name, like Republic Day"
          value={form.name}
          onChange={handleChange}
          required
        />
        <button type="submit">Add Holiday</button>
      </form>
      <div className="card">
        {holidays.length === 0 ? (
          <p>No holidays added yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Holiday</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {holidays.map((holiday) => (
                <tr key={holiday._id}>
                  <td>{holiday.date}</td>
                  <td>{holiday.name}</td>
                  <td>
                    <button
                      type="button"
                      className="secondary"
                      onClick={() => deleteHoliday(holiday._id)}
                    >
                      Delete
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

export default HolidaysPage;