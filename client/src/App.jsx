import { useEffect, useState } from "react";
import Header from "./components/Header";
import TaskList from "./components/TaskList";
import AddTaskForm from "./components/AddTaskForm";
import SearchBar from "./components/SearchBar";
import FilterTabs from "./components/FilterTabs";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  // Load saved tasks once when the app starts.
  useEffect(() => {
    try {
      const savedTasks = localStorage.getItem("studyai_tasks");
      if (savedTasks) {
        const parsedTasks = JSON.parse(savedTasks);
        if (Array.isArray(parsedTasks)) {
          setTasks(parsedTasks);
        }
      }
    } catch (error) {
      console.error("Could not load tasks from localStorage:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save tasks whenever the task list changes.
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("studyai_tasks", JSON.stringify(tasks));
    }
  }, [tasks, isLoaded]);

  function addTask(newTask) {
    setTasks((prevTasks) => [...prevTasks, newTask]);
  }

  function updateTask(updatedTask) {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === updatedTask.id ? updatedTask : task
      )
    );
  }

  function deleteTask(taskId) {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== taskId));
  }

  const visibleTasks = tasks.filter((task) => {
    const search = searchText.toLowerCase().trim();
    const matchesSearch =
      task.title.toLowerCase().includes(search) ||
      task.subject.toLowerCase().includes(search);

    const matchesFilter =
      activeFilter === "All" || task.status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="app">
      <Header />

      <main className="container">
        <h2>My Study Tasks</h2>
        <p className="page-description">
          Add, manage, and track your study activities.
        </p>

        <AddTaskForm addTask={addTask} />

        <section className="task-tools">
          <SearchBar searchText={searchText} setSearchText={setSearchText} />
          <FilterTabs
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
          />
        </section>

        <div className="task-count">
          Showing {visibleTasks.length} of {tasks.length} tasks
        </div>

        {isLoaded ? (
          <TaskList
            tasks={visibleTasks}
            updateTask={updateTask}
            deleteTask={deleteTask}
          />
        ) : (
          <p>Loading tasks...</p>
        )}
      </main>
    </div>
  );
}

export default App;
