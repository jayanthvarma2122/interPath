
import { createContext, useContext,useState } from "react";
import useLocalStorage from "../hooks/useLocalStorage";

const TaskContext = createContext();

export function TaskProvider({ children }) {
    const [tasks, setTasks] = useLocalStorage("studyai_tasks", []);
    const [searchText, setSearchText] = useState("");
    const [activeFilter, setActiveFilter] = useState("All");

    
    const addTask = (newTask) => {
        setTasks((previousTasks) => [
            ...previousTasks,
            newTask
        ]);
    };

    
    const updateTask = (updatedTask) => {
        setTasks((previousTasks) =>
            previousTasks.map((task) =>
                task.id === updatedTask.id ? updatedTask : task
            )
        );
    };

    
    const deleteTask = (taskId) => {
        setTasks((previousTasks) =>
            previousTasks.filter((task) => task.id !== taskId)
        );
    };

    
    const getTaskById = (taskId) => {
        return tasks.find((task) => task.id === Number(taskId));
    };

    
    const visibleTasks = tasks.filter((task) => {
        const matchesSearch =
            task.title.toLowerCase().includes(searchText.toLowerCase()) ||
            task.subject.toLowerCase().includes(searchText.toLowerCase());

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
        visibleTasks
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
