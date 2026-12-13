const TASKS_KEY = "studyai_tasks";


export const getTasks = async () => {
    try {
        const tasks = JSON.parse(
            localStorage.getItem(TASKS_KEY) || "[]"
        );

        return tasks;
    } catch (error) {
        throw new Error("Unable to load tasks");
    }
};


export const getTaskById = async (id) => {
    const tasks = await getTasks();

    return tasks.find(
        (task) => task.id === Number(id)
    ) || null;
};


export const createTask = async (taskData) => {
    const tasks = await getTasks();

    const newTask = {
        ...taskData,
        id: Date.now()
    };

    tasks.push(newTask);

    localStorage.setItem(
        TASKS_KEY,
        JSON.stringify(tasks)
    );

    return newTask;
};


export const updateTask = async (updatedTask) => {
    const tasks = await getTasks();

    const updatedTasks = tasks.map((task) =>
        task.id === updatedTask.id
            ? updatedTask
            : task
    );

    localStorage.setItem(
        TASKS_KEY,
        JSON.stringify(updatedTasks)
    );

    return updatedTask;
};


export const deleteTask = async (id) => {
    const tasks = await getTasks();

    const updatedTasks = tasks.filter(
        (task) => task.id !== id
    );

    localStorage.setItem(
        TASKS_KEY,
        JSON.stringify(updatedTasks)
    );

    return true;
};
