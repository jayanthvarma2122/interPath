
import { Link, useParams } from "react-router-dom";
import { useTasks } from "../context/TaskContext";

function TaskDetail() {
    const { id } = useParams();
    const { getTaskById } = useTasks();

    const task = getTaskById(id);

    if (!task) {
        return (
            <div>
                <h2>Task not found</h2>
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

            <Link to="/dashboard">
                Back to Dashboard
            </Link>
        </div>
    );
}

export default TaskDetail;
