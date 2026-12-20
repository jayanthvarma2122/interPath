const mongoose = require("mongoose");
const Task = require("../models/Task");
const Subject = require("../models/Subject");

const STATUS_VALUES = ["Pending", "In-Progress", "Completed"];
const PRIORITY_VALUES = ["Low", "Medium", "High"];
const POPULATE_SUBJECT = { path: "subjectId", select: "name description color" };

const matchEnumValue = (value, allowedValues) => {
    const normalized = value.trim().toLowerCase();
    return allowedValues.find(
        (item) => item.toLowerCase() === normalized
    );
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseDateBound = (value, isEndOfDay = false) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return null;
    }
    if (isEndOfDay && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
        date.setUTCHours(23, 59, 59, 999);
    }
    return date;
};

const resolveSubjectRef = async (subjectId, userId) => {
    if (!isValidObjectId(subjectId)) {
        const error = new Error("Invalid subjectId");
        error.statusCode = 400;
        throw error;
    }

    const subjectDoc = await Subject.findOne({ _id: subjectId, userId });
    if (!subjectDoc) {
        const error = new Error("Subject not found");
        error.statusCode = 404;
        throw error;
    }

    return subjectDoc;
};

const getAllTasks = async (req, res, next) => {
    try {
        const filter = { userId: req.user.id };

        const {
            status,
            priority,
            subject,
            subjectId,
            search,
            startDate,
            endDate,
            sort,
            order
        } = req.query;

        if (typeof status === "string" && status.trim()) {
            filter.status =
                matchEnumValue(status, STATUS_VALUES) || status.trim();
        }

        if (typeof priority === "string" && priority.trim()) {
            filter.priority =
                matchEnumValue(priority, PRIORITY_VALUES) || priority.trim();
        }

        if (typeof subjectId === "string" && subjectId.trim()) {
            if (!isValidObjectId(subjectId.trim())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid subjectId"
                });
            }
            filter.subjectId = subjectId.trim();
        }

        if (typeof subject === "string" && subject.trim()) {
            filter.subject = {
                $regex: `^${escapeRegex(subject.trim())}$`,
                $options: "i"
            };
        }

        const trimmedSearch = typeof search === "string" ? search.trim() : "";
        if (trimmedSearch) {
            filter.$text = { $search: trimmedSearch };
        }

        if (startDate || endDate) {
            const dueDateFilter = {};

            if (typeof startDate === "string" && startDate.trim()) {
                const start = parseDateBound(startDate.trim(), false);
                if (!start) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid startDate"
                    });
                }
                dueDateFilter.$gte = start;
            }

            if (typeof endDate === "string" && endDate.trim()) {
                const end = parseDateBound(endDate.trim(), true);
                if (!end) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid endDate"
                    });
                }
                dueDateFilter.$lte = end;
            }

            if (
                dueDateFilter.$gte &&
                dueDateFilter.$lte &&
                dueDateFilter.$gte > dueDateFilter.$lte
            ) {
                return res.status(400).json({
                    success: false,
                    message: "startDate cannot be after endDate"
                });
            }

            if (Object.keys(dueDateFilter).length > 0) {
                filter.dueDate = dueDateFilter;
            }
        }

        let sortOption = { createdAt: -1 };
        if (sort === "date") {
            sortOption = { dueDate: order === "desc" ? -1 : 1, createdAt: -1 };
        } else if (trimmedSearch) {
            sortOption = { score: { $meta: "textScore" }, createdAt: -1 };
        }

        const rawPage = Number.parseInt(req.query.page, 10);
        const rawLimit = Number.parseInt(req.query.limit, 10);

        const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
        const limit =
            Number.isInteger(rawLimit) && rawLimit > 0
                ? Math.min(rawLimit, 100)
                : 10;
        const skip = (page - 1) * limit;

        const projection = trimmedSearch ? { score: { $meta: "textScore" } } : undefined;

        const [tasks, total] = await Promise.all([
            Task.find(filter, projection)
                .populate(POPULATE_SUBJECT)
                .sort(sortOption)
                .skip(skip)
                .limit(limit),
            Task.countDocuments(filter)
        ]);

        const totalPages = Math.ceil(total / limit);

        res.status(200).json({
            success: true,
            count: tasks.length,
            total,
            pagination: {
                page,
                limit,
                total,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            },
            data: tasks
        });
    } catch (error) {
        next(error);
    }
};

const getTaskById = async (req, res, next) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            const error = new Error("Invalid task ID");
            error.statusCode = 400;
            return next(error);
        }

        const task = await Task.findOne({
            _id: req.params.id,
            userId: req.user.id
        }).populate(POPULATE_SUBJECT);

        if (!task) {
            const error = new Error("Task not found");
            error.statusCode = 404;
            return next(error);
        }

        res.status(200).json({
            success: true,
            data: task
        });
    } catch (error) {
        next(error);
    }
};

const createTask = async (req, res, next) => {
    try {
        const {
            title,
            subject,
            subjectId,
            description,
            priority,
            status,
            dueDate
        } = req.body || {};

        let resolvedSubjectName = subject;
        let resolvedSubjectId = null;

        if (subjectId) {
            const subjectDoc = await resolveSubjectRef(subjectId, req.user.id);
            resolvedSubjectId = subjectDoc._id;
            resolvedSubjectName = subject || subjectDoc.name;
        }

        const newTask = await Task.create({
            title,
            subject: resolvedSubjectName,
            subjectId: resolvedSubjectId,
            description,
            priority,
            status,
            dueDate: dueDate || null,
            userId: req.user.id
        });

        await newTask.populate(POPULATE_SUBJECT);

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: newTask
        });
    } catch (error) {
        next(error);
    }
};

const updateTask = async (req, res, next) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            const error = new Error("Invalid task ID");
            error.statusCode = 400;
            return next(error);
        }

        const {
            title,
            subject,
            subjectId,
            description,
            priority,
            status,
            dueDate
        } = req.body || {};

        const updates = { title };

        if (subjectId !== undefined) {
            if (subjectId === null || subjectId === "") {
                updates.subjectId = null;
                if (subject !== undefined) updates.subject = subject;
            } else {
                const subjectDoc = await resolveSubjectRef(subjectId, req.user.id);
                updates.subjectId = subjectDoc._id;
                updates.subject = subject || subjectDoc.name;
            }
        } else if (subject !== undefined) {
            updates.subject = subject;
        }

        if (description !== undefined) updates.description = description;
        if (priority !== undefined) updates.priority = priority;
        if (status !== undefined) updates.status = status;
        if (dueDate !== undefined) updates.dueDate = dueDate || null;

        const updatedTask = await Task.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.id
            },
            updates,
            {
                returnDocument: "after",
                runValidators: true
            }
        ).populate(POPULATE_SUBJECT);

        if (!updatedTask) {
            const error = new Error("Task not found");
            error.statusCode = 404;
            return next(error);
        }

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: updatedTask
        });
    } catch (error) {
        next(error);
    }
};

const deleteTask = async (req, res, next) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            const error = new Error("Invalid task ID");
            error.statusCode = 400;
            return next(error);
        }

        const deletedTask = await Task.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        }).populate(POPULATE_SUBJECT);

        if (!deletedTask) {
            const error = new Error("Task not found");
            error.statusCode = 404;
            return next(error);
        }

        res.status(200).json({
            success: true,
            message: "Task deleted successfully",
            data: deletedTask
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};
