import { useState } from "react";
import StudentsPage from "./pages/StudentsPage";
import AttendancePage from "./pages/AttendancePage";
import ReportPage from "./pages/ReportPage";
import HolidaysPage from "./pages/HolidaysPage";

function App() {
  const [activePage, setActivePage] = useState("students");
  return (
    <div className="container">
      <header>
        <h1>StudentRoster</h1>
        <p>Student records, daily attendance and monthly reports</p>
      </header>
      <nav className="tabs">
        <button type="button" className={activePage === "students" ? "active" : ""} onClick={() => setActivePage("students")} >
          Students
        </button>
        <button type="button" className={activePage === "attendance" ? "active" : ""} onClick={() => setActivePage("attendance")} >
          Mark Attendance
        </button>
        <button type="button" className={activePage === "report" ? "active" : ""} onClick={() => setActivePage("report")} >
          Monthly Report
        </button>
        <button type="button" className={activePage === "holidays" ? "active" : ""} onClick={() => setActivePage("holidays")} >
          Holidays
        </button>
      </nav>
      {activePage === "students" && <StudentsPage />}
      {activePage === "attendance" && <AttendancePage />}
      {activePage === "report" && <ReportPage />}
      {activePage === "holidays" && <HolidaysPage />}
    </div>
  );
}

export default App;