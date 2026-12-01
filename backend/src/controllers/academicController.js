
const academicService = require("../services/academicService");

function validDateRange(start, end) {
    return (
        typeof start === "string" &&
        typeof end === "string" &&
        !Number.isNaN(Date.parse(start)) &&
        !Number.isNaN(Date.parse(end)) &&
        end > start
    );
}

// ACADEMIC YEARS

async function listAcademicYears(req, res) {
    try {
        const data = await academicService.getAcademicYears(req.supabase);

        res.status(200).json({
            success: true,
            count: data.length,
            data
        });
    } catch (error) {
        console.error("Academic years error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve academic years"
        });
    }
}

async function addAcademicYear(req, res) {
    try {
        const { year_name, start_date, end_date, status } = req.body;

        if (!year_name || !validDateRange(start_date, end_date)) {
            return res.status(400).json({
                success: false,
                message: "Provide a year name and valid start/end dates"
            });
        }

        const allowedStatuses = ["Planned", "Active", "Completed"];

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid academic year status"
            });
        }

        const data = await academicService.createAcademicYear(
            req.supabase,
            {
                year_name,
                start_date,
                end_date,
                status: status || "Planned"
            }
        );

        res.status(201).json({
            success: true,
            message: "Academic year created successfully",
            data
        });
    } catch (error) {
        console.error("Create academic year error:", error);

        res.status(400).json({
            success: false,
            message: "Unable to create academic year. Check for duplicate year names or invalid information."
        });
    }
}

// ACADEMIC TERMS

async function listAcademicTerms(req, res) {
    try {
        const data = await academicService.getTerms(
            req.supabase,
            req.query.academic_year_id
        );

        res.status(200).json({
            success: true,
            count: data.length,
            data
        });
    } catch (error) {
        console.error("Academic terms error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve academic terms"
        });
    }
}

async function addAcademicTerm(req, res) {
    try {
        const {
            academic_year_id,
            term_number,
            term_name,
            start_date,
            end_date,
            status
        } = req.body;

        if (
            !academic_year_id ||
            !term_name ||
            !Number.isInteger(Number(term_number)) ||
            Number(term_number) <= 0 ||
            !validDateRange(start_date, end_date)
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid academic year, term number, name and date range"
            });
        }

        const allowedStatuses = ["Planned", "Active", "Completed"];

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid academic term status"
            });
        }

        const data = await academicService.createAcademicTerm(
            req.supabase,
            {
                academic_year_id,
                term_number: Number(term_number),
                term_name,
                start_date,
                end_date,
                status: status || "Planned"
            }
        );

        res.status(201).json({
            success: true,
            message: "Academic term created successfully",
            data
        });
    } catch (error) {
        console.error("Create academic term error:", error);

        res.status(400).json({
            success: false,
            message: error.message ||
                "Unable to create academic term"
        });
    }
}

// CLASSES

async function listClasses(req, res) {
    try {
        const data = await academicService.getClasses(req.supabase);

        res.status(200).json({
            success: true,
            count: data.length,
            data
        });
    } catch (error) {
        console.error("Classes error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to retrieve classes"
        });
    }
}

async function addClass(req, res) {
    try {
        const { grade, section, unit } = req.body;

        if (
            !Number.isInteger(Number(grade)) ||
            Number(grade) <= 0 ||
            !section ||
            String(section).length > 10 ||
            (unit && String(unit).length > 100)
        ) {
            return res.status(400).json({
                success: false,
                message: "Provide a valid grade, section and unit"
            });
        }

        const data = await academicService.createClass(
            req.supabase,
            {
                grade: Number(grade),
                section: String(section).trim(),
                unit: unit ? String(unit).trim() : "General"
            }
        );

        res.status(201).json({
            success: true,
            message: "Class created successfully",
            data
        });
    } catch (error) {
        console.error("Create class error:", error);

        res.status(400).json({
            success: false,
            message: "Unable to create class. This grade, section and unit may already exist."
        });
    }
}

module.exports = {
    listAcademicYears,
    addAcademicYear,
    listAcademicTerms,
    addAcademicTerm,
    listClasses,
    addClass
};
