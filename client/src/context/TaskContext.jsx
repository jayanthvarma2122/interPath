
import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import {
    getTasks as fetchTasks,
    createTask,
    updateTask as updateTaskAPI,
    deleteTask as deleteTaskAPI
} from "../services/taskService";

import { useAuth } from "./AuthContext";

const TaskContext = createContext();

export function TaskProvider({ children }) {
    const [tasks, setTasks] = useState([]);
    const [searchText, setSearchText] = useState("");
    const [activeFilter, setActiveFilter] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const { isAuthenticated, loading: authLoading } = useAuth();

    
    useEffect(() => {
        let active = true;

        const loadTasks = async () => {
            if (authLoading) return;

            if (!isAuthenticated) {
                setTasks([]);
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError("");

                const data = await fetchTasks();

                if (active) {
                    setTasks(Array.isArray(data) ? data.filter(task => task && typeof task === "object") : []);
                }
            } catch (err) {
                if (active) {
                    setError(err.message);
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadTasks();

        return () => {
            active = false;
        };
    }, [isAuthenticated, authLoading]);

    
    const addTask = async (newTask) => {
        try {
            setError("");

            const createdTask = await createTask(newTask);

            setTasks((previousTasks) => [
                ...previousTasks,
                createdTask
            ]);

            return createdTask;
        } catch (err) {
            setError(err.message);
            return null;
        }
    };

    // UPDATE TASK
    const updateTask = async (updatedTask) => {
        try {
            setError("");

            const updated = await updateTaskAPI(
                updatedTask.id,
                updatedTask
            );

            setTasks((previousTasks) =>
                previousTasks.map((task) =>
                    String(task.id) === String(updatedTask.id)
                        ? updated
                        : task
                )
            );

            return updated;
        } catch (err) {
            setError(err.message);
            return null;
        }
    };

    
    const deleteTask = async (taskId) => {
        try {
            setError("");

            await deleteTaskAPI(taskId);

            setTasks((previousTasks) =>
                previousTasks.filter(
                    (task) => String(task.id) !== String(taskId)
                )
            );
        } catch (err) {
            setError(err.message);
        }
    };

    
    const getTaskById = (taskId) => {
        return tasks.find(
            (task) => String(task.id) === String(taskId)
        );
    };

    
   const visibleTasks = tasks.filter((task) => {
    
    if (!task || typeof task !== "object") {
        return false;
    }

    const matchesSearch =
        (task.title || "").toLowerCase().includes(searchText.toLowerCase()) ||
        (task.subject || "").toLowerCase().includes(searchText.toLowerCase());

    const matchesFilter =
        activeFilter === "All" || task.status === activeFilter;

    return matchesSearch && matchesFilter;
});

    const value = {
        tasks,
        addTask,
        updateTask,
        deleteTask,
        getTaskById,
        searchText,
        setSearchText,
        activeFilter,
        setActiveFilter,
        visibleTasks,
        loading,
        error
    };

    return (
        <TaskContext.Provider value={value}>
            {children}
        </TaskContext.Provider>
    );
}

export function useTasks() {
    return useContext(TaskContext);
}
