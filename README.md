# StudentRoster

StudentRoster is a student records and attendance management system built with the MERN stack. It helps teachers manage students, mark daily attendance for a full class in one submit, and helps coordinators view monthly attendance percentages and students below 75%.

## Features

- Add and edit students in a class
- Mark attendance for the whole class in one submit
- Monthly attendance report with percentage for every student
- Shortage list of students below 75%
- Holiday management
- Clear blocking messages for invalid actions

## Validation Rules

- Duplicate roll number in the same class is blocked with a 409 error
- Same roll number in a different class is allowed
- Attendance cannot be marked for a future date
- Attendance cannot be marked on a Sunday
- Attendance cannot be marked on a holiday
- A student from another class cannot be marked in the selected class
- Duplicate attendance for the same student and date is blocked by a unique index
- Editing attendance older than 7 days requires admin override with a reason

## Tech Stack

- MongoDB
- Express.js
- React
- Node.js
- Mongoose
- Vite

## Project Structure

```text
student-roster/
  backend/
    src/
      config/
      models/
      routes/
      utils/
      server.js
  frontend/
    src/
      pages/
      services/
      App.jsx
      main.jsx
      index.css
```

## How to Run

### 1. Clone the project

```bash
git clone https://github.com/valeed910/student-roster.git
cd student-roster
```

### 2. Start MongoDB

Make sure MongoDB is running locally on your system.

### 3. Run the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder:

```text
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/student-roster
```

Then start the backend:

```bash
npm run dev
```

Backend will run on `http://localhost:5000`.

### 4. Run the frontend

Open a new terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder:

```text
VITE_API_URL=http://localhost:5000/api
```

Then start the frontend:

```bash
npm run dev
```

Frontend will run on `http://localhost:5173`.

## Date Format

All dates in this project use **DD-MM-YYYY** format, for example `02-01-2027`.
Monthly report uses **MM-YYYY** format, for example `01-2027`.

## Main APIs

| Method | API | Work |
|---|---|---|
| POST | `/api/students` | Add a student |
| GET | `/api/students?class=12` | List students of a class |
| PUT | `/api/students/:id` | Edit a student |
| POST | `/api/attendance` | Mark bulk attendance for a class and date |
| GET | `/api/attendance?class=12&date=02-01-2027` | Load attendance of a class for a date |
| PATCH | `/api/attendance/:id` | Edit one attendance record |
| GET | `/api/reports/attendance?class=12&month=01-2027` | Monthly attendance report |
| POST | `/api/holidays` | Add a holiday |
| GET | `/api/holidays` | List holidays |
| DELETE | `/api/holidays/:id` | Delete a holiday |

## How Monthly Report Works

Working days are counted by excluding Sundays and holidays. Attendance percentage is calculated in the backend using MongoDB aggregation, not in the browser. Students below 75% are returned in a separate shortage list.

## Pages

- Students
- Mark Attendance
- Monthly Report
- Holidays

## Links

- GitHub: https://github.com/valeed910/student-roster
- Google Drive: https://drive.google.com/drive/folders/1fhillcCfV9CTS_mBryJEl_1YFDLRq7vz9?usp=sharing

