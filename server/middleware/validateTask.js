const validateTask = (req, res, next) => {
    const body = req.body || {};
    const { title, subject, subjectId, priority, status, dueDate } = body;

    const errors = [];

    // Validate title
    if (typeof title !== "string" || !title.trim()) {
        errors.push("Task title is required");
    } else if (title.trim().length > 100) {
        errors.push("Title must be 100 characters or less");
    }

    // Validate subject (either subject name or subjectId reference is required)
    const hasSubjectName = typeof subject === "string" && subject.trim().length > 0;
    const hasSubjectId = typeof subjectId === "string" && subjectId.trim().length > 0;

    if (!hasSubjectName && !hasSubjectId) {
        errors.push("Subject is required");
    }

    // Validate priority
    if (priority && !["Low", "Medium", "High"].includes(priority)) {
        errors.push("Priority must be Low, Medium or High");
    }

    // Validate status
    if (
        status &&
        !["Pending", "In-Progress", "Completed"].includes(status)
    ) {
        errors.push("Status must be Pending, In-Progress or Completed");
    }

    // Validate due date if provided
    if (dueDate) {
        const date = new Date(dueDate);
        if (Number.isNaN(date.getTime())) {
            errors.push("Invalid due date");
        }
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors
        });
    }

    // Clean input
    req.body.title = title.trim();
    if (hasSubjectName) {
        req.body.subject = subject.trim();
    }
    if (hasSubjectId) {
        req.body.subjectId = subjectId.trim();
    }

    next();
};

module.exports = validateTask;
