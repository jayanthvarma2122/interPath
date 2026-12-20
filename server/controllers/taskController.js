const mongoose = require("mongoose");
const Task = require("../models/Task");

const STATUS_VALUES = ["Pending", "In-Progress", "Completed"];
const PRIORITY_VALUES = ["Low", "Medium", "High"];

const matchEnumValue = (value, allowedValues) => {
    const normalized = value.trim().toLowerCase();
    return allowedValues.find(
        (item) => item.toLowerCase() === normalized
    );
};

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getAllTasks = async (req, res, next) => {
    try {
        const filter = { userId: req.user.id };

        const { status, priority, sort, order } = req.query;

        if (typeof status === "string" && status.trim()) {
            filter.status =
                matchEnumValue(status, STATUS_VALUES) || status.trim();
        }

        if (typeof priority === "string" && priority.trim()) {
            filter.priority =
                matchEnumValue(priority, PRIORITY_VALUES) || priority.trim();
        }

        let sortOption = { createdAt: -1 };
        if (sort === "date") {
            sortOption = { dueDate: order === "desc" ? -1 : 1, createdAt: -1 };
        }

        const rawPage = Number.parseInt(req.query.page, 10);
        const rawLimit = Number.parseInt(req.query.limit, 10);

        const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
        const limit =
            Number.isInteger(rawLimit) && rawLimit > 0
                ? Math.min(rawLimit, 100)
                : 10;
        const skip = (page - 1) * limit;

        const [tasks, total] = await Promise.all([
            Task.find(filter).sort(sortOption).skip(skip).limit(limit),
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
        });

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
        const { title, subject, description, priority, status, dueDate } =
            req.body || {};

        const newTask = await Task.create({
            title,
            subject,
            description,
            priority,
            status,
            dueDate: dueDate || null,
            userId: req.user.id
        });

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

        const { title, subject, description, priority, status, dueDate } =
            req.body || {};

        const updates = { title, subject };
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
        );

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
        });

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
