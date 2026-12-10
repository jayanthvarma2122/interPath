
function TaskCard({ task }) {
  return (
    <div className="task-card">
      <h3>{task.title}</h3>

      <p>Subject: {task.subject}</p>

      <span className={`priority ${task.priority.toLowerCase()}`}>
        {task.priority}
      </span>

      <p>Status: {task.status}</p>
    </div>
  );
}

export default TaskCard;
