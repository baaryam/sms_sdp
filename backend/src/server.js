
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const testRoutes = require("./routes/testRoutes");
const studentRoutes = require("./routes/studentRoutes");
const academicRoutes = require("./routes/academicRoutes");
const enrollmentRoutes = require("./routes/enrollmentRoutes");
const promotionRoutes = require("./routes/promotionRoutes");
const parentRoutes = require("./routes/parentRoutes");
const parentPortalRoutes = require("./routes/parentPortalRoutes");
const teacherRoutes = require("./routes/teacherRoutes");
const subjectAssignmentRoutes = require("./routes/subjectAssignmentRoutes");
const subjectEnrollmentRoutes = require("./routes/subjectEnrollmentRoutes");
const timetableRoutes = require("./routes/timetableRoutes");
const examinationRoutes = require("./routes/examinationRoutes");
const examinationResultRoutes = require("./routes/examinationResultRoutes");
const subjectRoutes = require("./routes/subjectRoutes");
const announcementRoutes = require("./routes/announcementRoutes");
const feedbackRoutes = require("./routes/feedbackRoutes");


const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/test", testRoutes);
app.get("/", (req, res) => {
    res.json({
        message: "GMMS Backend API is running",
        status: "success"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/academic", academicRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/promotions", promotionRoutes);
app.use("/api/parents", parentRoutes);
app.use("/api/parent-portal", parentPortalRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/subject-assignments", subjectAssignmentRoutes);
app.use("/api/subject-enrollments", subjectEnrollmentRoutes);
app.use("/api/timetables", timetableRoutes);
app.use("/api/examinations", examinationRoutes);
app.use("/api/examination-results", examinationResultRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/feedback", feedbackRoutes);


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`GMMS server running on port ${PORT}`);
});
