import { useState } from "react";
import StudentsPage from "./pages/StudentsPage";
import AttendancePage from "./pages/AttendancePage";

function App() {
  const [activePage, setActivePage] = useState("students");
  return (
    <div className="container">
      <header>
        <h1>StudentRoster</h1>
      </header>
      <nav className="tabs">
        <button
          type="button"
          className={activePage === "students" ? "active" : ""}
          onClick={() => setActivePage("students")}
        >
          Students
        </button>
        <button
          type="button"
          className={activePage === "attendance" ? "active" : ""}
          onClick={() => setActivePage("attendance")}
        >
          Mark Attendance
        </button>
      </nav>
      {activePage === "students" && <StudentsPage />}
      {activePage === "attendance" && <AttendancePage />}
    </div>
  );
}

export default App;