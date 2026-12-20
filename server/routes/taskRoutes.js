
const express = require("express");
const router = express.Router();

const {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
} = require("../controllers/taskController");

const validateTask = require("../middleware/validateTask");
const { protect } = require("../middleware/auth");


router.use(protect);

router.get("/", getAllTasks);

router.post("/", validateTask, createTask);

router.get("/:id", getTaskById);

router.put("/:id", validateTask, updateTask);

router.delete("/:id", deleteTask);

module.exports = router;
