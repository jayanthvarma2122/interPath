const mongoose = require("mongoose");
const Subject = require("../models/Subject");
const Task = require("../models/Task");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getAllSubjects = async (req, res, next) => {
    try {
        const subjects = await Subject.find({ userId: req.user.id }).sort({
            name: 1
        });

        res.status(200).json({
            success: true,
            count: subjects.length,
            data: subjects
        });
    } catch (error) {
        next(error);
    }
};

const getSubjectById = async (req, res, next) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            const error = new Error("Invalid subject ID");
            error.statusCode = 400;
            return next(error);
        }

        const subject = await Subject.findOne({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!subject) {
            const error = new Error("Subject not found");
            error.statusCode = 404;
            return next(error);
        }

        res.status(200).json({
            success: true,
            data: subject
        });
    } catch (error) {
        next(error);
    }
};

const createSubject = async (req, res, next) => {
    try {
        const { name, description, color } = req.body || {};

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Subject name is required"
            });
        }

        const trimmedName = name.trim();

        const existing = await Subject.findOne({
            userId: req.user.id,
            name: trimmedName
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Subject already exists"
            });
        }

        const newSubject = await Subject.create({
            name: trimmedName,
            ...(description !== undefined ? { description } : {}),
            ...(color !== undefined ? { color } : {}),
            userId: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Subject created successfully",
            data: newSubject
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Subject already exists"
            });
        }
        next(error);
    }
};

const updateSubject = async (req, res, next) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            const error = new Error("Invalid subject ID");
            error.statusCode = 400;
            return next(error);
        }

        const { name, description, color } = req.body || {};
        const updates = {};

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Subject name cannot be empty"
                });
            }
            updates.name = name.trim();
        }
        if (description !== undefined) updates.description = description;
        if (color !== undefined) updates.color = color;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide at least one field to update"
            });
        }

        const updatedSubject = await Subject.findOneAndUpdate(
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

        if (!updatedSubject) {
            const error = new Error("Subject not found");
            error.statusCode = 404;
            return next(error);
        }

        if (updates.name) {
            await Task.updateMany(
                { subjectId: updatedSubject._id, userId: req.user.id },
                { $set: { subject: updatedSubject.name } }
            );
        }

        res.status(200).json({
            success: true,
            message: "Subject updated successfully",
            data: updatedSubject
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Subject already exists"
            });
        }
        next(error);
    }
};

const deleteSubject = async (req, res, next) => {
    try {
        if (!isValidObjectId(req.params.id)) {
            const error = new Error("Invalid subject ID");
            error.statusCode = 400;
            return next(error);
        }

        const deletedSubject = await Subject.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.id
        });

        if (!deletedSubject) {
            const error = new Error("Subject not found");
            error.statusCode = 404;
            return next(error);
        }

        await Task.updateMany(
            { subjectId: deletedSubject._id, userId: req.user.id },
            { $set: { subjectId: null } }
        );

        res.status(200).json({
            success: true,
            message: "Subject deleted successfully",
            data: deletedSubject
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAllSubjects,
    getSubjectById,
    createSubject,
    updateSubject,
    deleteSubject
};
