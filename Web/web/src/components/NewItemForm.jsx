// Component: NewItemForm
// Purpose: Modal form for adding a new item to the database, including image upload

import { useEffect, useState } from 'react';

function NewItemForm({ onClose, onSuccess }) {
  // Form fields state
  const [form, setForm] = useState({
    name: '',
    description: '',
    category_id: ''
  });

  // File input for image upload
  const [image, setImage] = useState(null);

  // List of categories from backend
  const [categories, setCategories] = useState([]);

  // Modal flag for success confirmation
  const [success, setSuccess] = useState(false);

  // Fetch categories on mount
  useEffect(() => {
    fetch('http://localhost:3000/categories')
      .then(res => res.json())
      .then(setCategories);
  }, []);

  // Handle form submission with authentication
  const handleSubmit = (e) => {
  e.preventDefault();

  // Build multipart form data
  const formData = new FormData();
  formData.append('name', form.name);
  formData.append('description', form.description);
  formData.append('category_id', form.category_id);
  if (image) formData.append('image', image);

  // Get auth token from localStorage, sessionStorage, or context
  const token = localStorage.getItem('token'); // or however you store your token

  // POST request to create a new item with auth headers
  fetch('http://localhost:3000/items', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    body: formData
  })
    .then(res => {
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      return res.json();
    })
    .then(() => {
      onSuccess(); // Refresh list in parent
      setSuccess(true); // Show success modal
      setForm({ name: '', description: '', category_id: '' }); // Reset form
      setImage(null); // Clear file input
    })
    .catch(error => {
      console.error('Error adding item:', error);
      // Handle error (show error message to user)
    });
  };

  return (
    <div className="fixed inset-0 bg-gray-500/50 flex items-center justify-center z-50">
      <div className="bg-stone-600 p-6 rounded-xl shadow-lg w-[90%] max-w-lg relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-4 text-3xl font-bold text-white hover:text-gray-700"
        >
          ×
        </button>

        {/* Form Heading */}
        <h2 className="text-2xl font-semibold mb-4">Add New Item</h2>

        {/* Form body */}
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Name"
            className="w-full border p-2 rounded mb-3"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <textarea
            placeholder="Description"
            className="w-full border p-2 rounded mb-3"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
          />
          <select
            value={form.category_id}
            onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            className="w-full border p-2 rounded mb-3 cursor-pointer"
            required
          >
            <option value="">Select Category</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>

          {/* File input for image */}
          <input
            type="file"
            onChange={(e) => setImage(e.target.files[0])}
            className="mb-4 block w-full text-md text-white file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-md file:font-semibold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100 file:cursor-pointer"
            accept="image/*"
          />

          {/* Submit button */}
          <button type="submit" className="w-full bg-pink-500 text-white px-4 py-2 rounded-xl hover:bg-pink-700 cursor-pointer">
            Add Item
          </button>
        </form>

        {/* Success modal */}
        {success && (
          <div className="fixed inset-0 bg-gray-500/50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-xl shadow-lg w-[90%] max-w-sm text-center">
              <h2 className="text-xl font-bold mb-2 text-pink-500">Success!</h2>
              <p className="text-gray-700 mb-4">Item added successfully.</p>
              <button
                onClick={() => {
                  setSuccess(false); // Close success modal
                  onClose(); // Close main form modal
                }}
                className="bg-pink-500 text-white px-4 py-2 rounded hover:bg-pink-700"
              >
                Ok
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default NewItemForm;
