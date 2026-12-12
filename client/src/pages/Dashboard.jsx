
import Header from "../components/Header";
import AddTaskForm from "../components/AddTaskForm";
import SearchBar from "../components/SearchBar";
import FilterTabs from "../components/FilterTabs";
import TaskList from "../components/TaskList";
import { useTasks } from "../context/TaskContext";

function Dashboard() {
    const {
        tasks,
        addTask,
        updateTask,
        deleteTask,
        searchText,
        setSearchText,
        activeFilter,
        setActiveFilter,
        visibleTasks
    } = useTasks();

    return (
        <div className="container">
            <Header />

            <main>
                <h1>My Dashboard</h1>
                <p>Manage your study tasks in one place.</p>

                <AddTaskForm addTask={addTask} />

                <SearchBar
                    searchText={searchText}
                    setSearchText={setSearchText}
                />

                <FilterTabs
                    activeFilter={activeFilter}
                    setActiveFilter={setActiveFilter}
                />

                <h3>
                    Total Tasks: {tasks.length}
                </h3>

                <TaskList
                    tasks={visibleTasks}
                    updateTask={updateTask}
                    deleteTask={deleteTask}
                />
            </main>
        </div>
    );
}

export default Dashboard;
