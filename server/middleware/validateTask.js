
const validateTask = (req, res, next) => {
    const { title, subject, priority, status } = req.body;

    const errors = [];

    // Validate title
    if (!title || !title.trim()) {
        errors.push("Task title is required");
    } else if (title.trim().length > 100) {
        errors.push("Title must be 100 characters or less");
    }

    // Validate subject
    if (!subject || !subject.trim()) {
        errors.push("Subject is required");
    }

    // Validate priority
    if (
        priority &&
        !["Low", "Medium", "High"].includes(priority)
    ) {
        errors.push("Priority must be Low, Medium or High");
    }

    // Validate status
    if (
        status &&
        !["Pending", "In-Progress", "Completed"].includes(status)
    ) {
        errors.push(
            "Status must be Pending, In-Progress or Completed"
        );
    }

    // Validate due date if provided
    if (req.body.dueDate) {
        const date = new Date(req.body.dueDate);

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
    req.body.subject = subject.trim();

    next();
};

module.exports = validateTask;
