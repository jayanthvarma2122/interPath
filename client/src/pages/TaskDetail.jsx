import { Link, useParams } from "react-router-dom";
import { useTasks } from "../context/TaskContext";
import LoadingSpinner from "../components/LoadingSpinner";

function TaskDetail() {
    const { id } = useParams();
    const { getTaskById, loading } = useTasks();

    if (loading) {
        return <LoadingSpinner />;
    }

    const task = getTaskById(id);

    if (!task) {
        return (
            <div className="task-detail">
                <h2>Task Not Found</h2>
                <p>The requested task does not exist.</p>
                <Link to="/dashboard">Back to Dashboard</Link>
            </div>
        );
    }

    return (
        <div className="task-detail">
            <h1>Task Details</h1>
            <h2>{task.title}</h2>
            <p>
                <strong>Subject:</strong> {task.subject}
            </p>
            <p>
                <strong>Priority:</strong> {task.priority}
            </p>
            <p>
                <strong>Status:</strong> {task.status}
            </p>
            {task.description && (
                <p>
                    <strong>Description:</strong> {task.description}
                </p>
            )}
            {task.dueDate && (
                <p>
                    <strong>Due Date:</strong>{" "}
                    {new Date(task.dueDate).toLocaleDateString()}
                </p>
            )}
            <Link to="/dashboard">Back to Dashboard</Link>
        </div>
    );
}

export default TaskDetail;
