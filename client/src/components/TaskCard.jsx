
import { memo, useState } from "react";
import { Link } from "react-router-dom";
import EditTaskForm from "./EditTaskForm";

function TaskCard({ task, updateTask, deleteTask }) {
    const [isEditing, setIsEditing] = useState(false);

    function changeStatus(e) {
        updateTask({
            ...task,
            status: e.target.value
        });
    }

    if (isEditing) {
        return (
            <article className="task-card">
                <EditTaskForm
                    task={task}
                    saveTask={(updatedTask) => {
                        updateTask(updatedTask);
                        setIsEditing(false);
                    }}
                    cancelEdit={() => setIsEditing(false)}
                />
            </article>
        );
    }

    return (
        <article className="task-card">
            <h3>{task.title}</h3>

            <p>Subject: {task.subject}</p>

            <span className={`priority ${task.priority.toLowerCase()}`}>
                {task.priority}
            </span>

            <div className="task-status">
                <label htmlFor={`status-${task.id}`}>
                    Status:
                </label>

                <select
                    id={`status-${task.id}`}
                    value={task.status}
                    onChange={changeStatus}
                >
                    <option value="Pending">Pending</option>
                    <option value="In-Progress">In-Progress</option>
                    <option value="Completed">Completed</option>
                </select>
            </div>

            <div className="task-actions">
                <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                >
                    Edit
                </button>

                <button
                    type="button"
                    className="delete-button"
                    onClick={() => deleteTask(task.id)}
                >
                    Delete
                </button>

                <Link to={`/tasks/${task.id}`}>
                    View Details
                </Link>
            </div>
        </article>
    );
}

export default memo(TaskCard);
