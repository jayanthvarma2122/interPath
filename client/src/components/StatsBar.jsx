function StatsBar({ tasks = [] }) {
    const safeTasks = Array.isArray(tasks)
        ? tasks.filter(
            task => task && typeof task === "object"
        )
        : [];

    const total = safeTasks.length;

    const pending = safeTasks.filter(
        task => task.status === "Pending"
    ).length;

    const inProgress = safeTasks.filter(
        task => task.status === "In-Progress"
    ).length;

    const completed = safeTasks.filter(
        task => task.status === "Completed"
    ).length;

    return (
        <div className="stats-container">
            <div className="stat-card">
                <h3>{total}</h3>
                <p>Total Tasks</p>
            </div>

            <div className="stat-card">
                <h3>{pending}</h3>
                <p>Pending</p>
            </div>

            <div className="stat-card">
                <h3>{inProgress}</h3>
                <p>In Progress</p>
            </div>

            <div className="stat-card">
                <h3>{completed}</h3>
                <p>Completed</p>
            </div>
        </div>
    );
}

export default StatsBar;
