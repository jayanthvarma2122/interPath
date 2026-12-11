import { useEffect, useState } from "react";

function SearchBar({ searchText, setSearchText }) {
  const [inputValue, setInputValue] = useState(searchText);

  // Wait briefly after typing before applying the search.
  useEffect(() => {
    const timerId = setTimeout(() => {
      setSearchText(inputValue);
    }, 300);

    return () => clearTimeout(timerId);
  }, [inputValue, setSearchText]);

  return (
    <input
      className="search-input"
      type="search"
      placeholder="Search by task or subject..."
      value={inputValue}
      onChange={(e) => setInputValue(e.target.value)}
      aria-label="Search tasks"
    />
  );
}

export default SearchBar;
