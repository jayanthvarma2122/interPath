
import Header from "../components/Header";
import AddTaskForm from "../components/AddTaskForm";
import SearchBar from "../components/SearchBar";
import FilterTabs from "../components/FilterTabs";
import TaskList from "../components/TaskList";

import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import EmptyState from "../components/EmptyState";
import StatsBar from "../components/StatsBar";

import { useTasks } from "../context/TaskContext";
import { getTasks } from "../services/taskService";
import useFetch from "../hooks/useFetch";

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

    // Fetch initial task data from mock API
    const {
        loading,
        error
    } = useFetch(getTasks, []);

    return (
        <div className="container">
            <Header />

            <main>
                <h1>My Dashboard</h1>

                <p>
                    Manage your study tasks in one place.
                </p>

                <StatsBar tasks={tasks} />

                <AddTaskForm addTask={addTask} />

                <SearchBar
                    searchText={searchText}
                    setSearchText={setSearchText}
                />

                <FilterTabs
                    activeFilter={activeFilter}
                    setActiveFilter={setActiveFilter}
                />

                <h2>My Tasks</h2>

                {loading ? (
                    <LoadingSpinner />
                ) : error ? (
                    <ErrorMessage message={error} />
                ) : visibleTasks.length === 0 ? (
                    <EmptyState />
                ) : (
                    <TaskList
                        tasks={visibleTasks}
                        updateTask={updateTask}
                        deleteTask={deleteTask}
                    />
                )}
            </main>
        </div>
    );
}

export default Dashboard;
