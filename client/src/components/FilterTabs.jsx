const filters = ["All", "Pending", "In-Progress", "Completed"];

function FilterTabs({ activeFilter, setActiveFilter }) {
  return (
    <div className="filter-tabs" aria-label="Filter tasks by status">
      {filters.map((filter) => (
        <button
          key={filter}
          type="button"
          className={activeFilter === filter ? "filter-tab active" : "filter-tab"}
          onClick={() => setActiveFilter(filter)}
        >
          {filter}
        </button>
      ))}
    </div>
  );
}

export default FilterTabs;
