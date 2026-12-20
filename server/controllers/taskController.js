
let tasks = [];
let lastTaskId = 0;

const generateTaskId = () => {
    const now = Date.now();
    lastTaskId = now > lastTaskId ? now : lastTaskId + 1;
    return lastTaskId;
};


const getAllTasks = (req, res) => {
    let result = tasks.filter(
        task => task.userId === req.user.id
    );

    const { status, priority, sort, order } = req.query;

    if (status) {
        result = result.filter(
            task => task.status.toLowerCase() === status.toLowerCase()
        );
    }

    if (priority) {
        result = result.filter(
            task => task.priority.toLowerCase() === priority.toLowerCase()
        );
    }

    if (sort === "date") {
        result.sort((a, b) => {
            const dateA = a.dueDate
                ? new Date(a.dueDate).getTime()
                : 0;

            const dateB = b.dueDate
                ? new Date(b.dueDate).getTime()
                : 0;

            return order === "desc"
                ? dateB - dateA
                : dateA - dateB;
        });
    }

    res.status(200).json({
        success: true,
        count: result.length,
        data: result
    });
};


const getTaskById = (req, res, next) => {
    const task = tasks.find(
        task =>
            task.id === Number(req.params.id) &&
            task.userId === req.user.id
    );

    if (!task) {
        const error = new Error("Task not found");
        error.statusCode = 404;
        return next(error);
    }

    res.status(200).json({
        success: true,
        data: task
    });
};


const createTask = (req, res) => {
    const newTask = {
        id: generateTaskId(),
        ...req.body,
        userId: req.user.id,
        createdAt: new Date().toISOString()
    };

    tasks.push(newTask);

    res.status(201).json({
        success: true,
        message: "Task created successfully",
        data: newTask
    });
};


const updateTask = (req, res, next) => {
    const taskIndex = tasks.findIndex(
        task =>
            task.id === Number(req.params.id) &&
            task.userId === req.user.id
    );

    if (taskIndex === -1) {
        const error = new Error("Task not found");
        error.statusCode = 404;
        return next(error);
    }

    const { userId, id, ...updates } = req.body;

    tasks[taskIndex] = {
        ...tasks[taskIndex],
        ...updates
    };

    res.status(200).json({
        success: true,
        message: "Task updated successfully",
        data: tasks[taskIndex]
    });
};


const deleteTask = (req, res, next) => {
    const taskIndex = tasks.findIndex(
        task =>
            task.id === Number(req.params.id) &&
            task.userId === req.user.id
    );

    if (taskIndex === -1) {
        const error = new Error("Task not found");
        error.statusCode = 404;
        return next(error);
    }

    const deletedTask = tasks.splice(taskIndex, 1)[0];

    res.status(200).json({
        success: true,
        message: "Task deleted successfully",
        data: deletedTask
    });
};

module.exports = {
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    deleteTask
};
