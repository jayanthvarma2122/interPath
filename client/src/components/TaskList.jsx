import TaskCard from "./TaskCard";

function TaskList({ tasks, updateTask, deleteTask }) {
  if (tasks.length === 0) {
    return <p className="empty-message">No matching tasks found.</p>;
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          updateTask={updateTask}
          deleteTask={deleteTask}
        />
      ))}
    </div>
  );
}

export default TaskList;
