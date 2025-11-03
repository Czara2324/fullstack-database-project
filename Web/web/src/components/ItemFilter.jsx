// Component: ItemFilter
// Purpose: Display a category dropdown to filter items by category

import { useEffect, useState } from 'react';

function ItemFilter({ selected, onChange }) {
  const [categories, setCategories] = useState([]); // Holds the list of categories fetched from the server

  // Fetch category data from backend when component mounts
  useEffect(() => {
    fetch('http://localhost:3000/categories')
      .then((res) => res.json())
      .then(setCategories); // Store categories in state
  }, []);

  return (
    <div className="flex items-center">
      {/* Title */}
      <h2 className="text-2xl font-semibold mr-4 text-gray-500">Filter by:</h2>
      
      {/* Dropdown menu to choose category */}
      <select
        value={selected} // Current selected category value
        onChange={(e) => onChange(e.target.value)} // Pass selected value to parent
        className="border p-3 rounded-lg shadow bg-pink-100 text-pink-500 text-lg"
      >
        <option value="">All Categories</option> {/* Default option */}
        {/* Generate dropdown options from category list */}
        {categories.map((cat) => (
          <option key={cat.id} value={cat.name}>
            {cat.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export default ItemFilter;
