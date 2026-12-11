import { useState } from "react";

function EditTaskForm({ task, saveTask, cancelEdit }) {
  const [title, setTitle] = useState(task.title);
  const [subject, setSubject] = useState(task.subject);
  const [priority, setPriority] = useState(task.priority);
  const [errors, setErrors] = useState({});

  function handleSubmit(e) {
    e.preventDefault();

    const newErrors = {};
    if (!title.trim()) {
      newErrors.title = "Task title is required.";
    } else if (title.trim().length > 100) {
      newErrors.title = "Title must be 100 characters or less.";
    }

    if (!subject.trim()) {
      newErrors.subject = "Subject is required.";
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    saveTask({
      ...task,
      title: title.trim(),
      subject: subject.trim(),
      priority,
    });
  }

  return (
    <form className="edit-task-form" onSubmit={handleSubmit} noValidate>
      <div className="form-field">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title"
          maxLength={101}
        />
        {errors.title && <small className="field-error">{errors.title}</small>}
      </div>

      <div className="form-field">
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject"
        />
        {errors.subject && (
          <small className="field-error">{errors.subject}</small>
        )}
      </div>

      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
        aria-label="Task priority"
      >
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>

      <div className="edit-actions">
        <button type="submit">Save</button>
        <button type="button" className="secondary-button" onClick={cancelEdit}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default EditTaskForm;
