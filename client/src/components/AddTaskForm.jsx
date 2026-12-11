import { useState } from "react";

function AddTaskForm({ addTask }) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [priority, setPriority] = useState("Medium");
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

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    const newTask = {
      id: Date.now(),
      title: title.trim(),
      subject: subject.trim(),
      priority,
      status: "Pending",
    };

    addTask(newTask);
    setTitle("");
    setSubject("");
    setPriority("Medium");
    setErrors({});
  }

  return (
    <form onSubmit={handleSubmit} className="task-form" noValidate>
      <div className="form-field">
        <input
          type="text"
          placeholder="Task title"
          value={title}
          maxLength={101}
          onChange={(e) => setTitle(e.target.value)}
          aria-invalid={Boolean(errors.title)}
        />
        {errors.title && <small className="field-error">{errors.title}</small>}
      </div>

      <div className="form-field">
        <input
          type="text"
          placeholder="Subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          aria-invalid={Boolean(errors.subject)}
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

      <button type="submit">Add Task</button>
    </form>
  );
}

export default AddTaskForm;
