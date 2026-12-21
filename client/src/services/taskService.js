import { apiRequest } from "./api";

const sanitizeTaskPayload = (taskData = {}) => {
    const {
        title,
        subject,
        subjectId,
        description,
        priority,
        status,
        dueDate,
    } = taskData;

    const payload = { title, subject, priority, status };
    if (subjectId !== undefined && subjectId !== "") payload.subjectId = subjectId;
    if (description !== undefined) payload.description = description;
    if (dueDate !== undefined && dueDate !== "") payload.dueDate = dueDate;
    return payload;
};

export const getTasks = async (queryParams = {}) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(queryParams)) {
        if (value !== undefined && value !== null && value !== "") {
            params.set(key, String(value));
        }
    }
    const queryString = params.toString();
    const endpoint = queryString ? `/tasks?${queryString}` : "/tasks";
    const data = await apiRequest(endpoint);
    return data.data || [];
};

export const getTaskById = async (id) => {
    const data = await apiRequest(`/tasks/${id}`);
    return data.data;
};

export const createTask = async (taskData) => {
    const data = await apiRequest("/tasks", {
        method: "POST",
        body: JSON.stringify(sanitizeTaskPayload(taskData)),
    });
    return data.data;
};

export const updateTask = async (id, taskData) => {
    const data = await apiRequest(`/tasks/${id}`, {
        method: "PUT",
        body: JSON.stringify(sanitizeTaskPayload(taskData)),
    });
    return data.data;
};

export const deleteTask = async (id) => {
    return apiRequest(`/tasks/${id}`, {
        method: "DELETE",
    });
};
