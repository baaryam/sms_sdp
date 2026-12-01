const express = require("express");

const { authenticateUser } =
    require("../middleware/authMiddleware");

const { authorizeRoles } =
    require("../middleware/roleMiddleware");

const {
    listAcademicYears,
    addAcademicYear,
    listAcademicTerms,
    addAcademicTerm,
    listClasses,
    addClass
} = require("../controllers/academicController");

const router = express.Router();

router.use(authenticateUser);

router.get("/years", listAcademicYears);
router.post("/years", authorizeRoles("Admin"), addAcademicYear);

router.get("/terms", listAcademicTerms);
router.post("/terms", authorizeRoles("Admin"), addAcademicTerm);

router.get("/classes", listClasses);
router.post("/classes", authorizeRoles("Admin"), addClass);

module.exports = router;