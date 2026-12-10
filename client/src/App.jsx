
import { useState } from "react";
import Header from "./components/Header";
import TaskList from "./components/TaskList";
import AddTaskForm from "./components/AddTaskForm";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);

  function addTask(newTask) {
    setTasks((prevTasks) => [...prevTasks, newTask]);
  }

  return (
    <div className="app">
      <Header />

      <main className="container">
        <h2>My Study Tasks</h2>

        <AddTaskForm addTask={addTask} />

        <TaskList tasks={tasks} />
      </main>
    </div>
  );
}

export default App;
