// Component for the item edit form modal
import { useState, useEffect } from 'react';

function ItemEditFormModal({ initialData, onClose, onSubmit }) {
  // Local state for form fields and categories
  const [form, setForm] = useState({ name: '', description: '', category_id: '' });
  const [categories, setCategories] = useState([]);
  const [image, setImage] = useState(null); // Holds the new image file (optional)

  // Load categories and pre-fill form when modal opens
  useEffect(() => {
    fetch('http://localhost:3000/categories')
      .then(res => res.json())
      .then(data => setCategories(data));

    if (initialData) {
      setForm({
        name: initialData.name,
        description: initialData.description,
        category_id: initialData.category_id,
      });
    }
  }, [initialData]);

  // Handle input field changes
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // When user submits the form
  const handleSubmit = (e) => {
    e.preventDefault();

    // Prepare form data to send (including file)
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('description', form.description);
    formData.append('category_id', form.category_id);
    if (image) formData.append('image', image);

    onSubmit(formData); // Pass data to parent
  };

  // Optional delete function with confirmation
  const handleDelete = () => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;

    fetch(`http://localhost:3000/items/${initialData.id}`, {
      method: 'DELETE'
    }).then(() => {
      onClose();
      window.location.href = '/'; // Redirect to homepage
    });
  };

  return (
    <div className="fixed inset-0 bg-gray-500/50 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-stone-600 p-6 rounded-2xl w-96">
        <h2 className="text-xl mb-4 font-bold text-white">Edit Item</h2>

        {/* Name field */}
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          className="w-full mb-2 p-2 border rounded"
          placeholder="Name"
        />

        {/* Description field */}
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          className="w-full mb-2 p-2 border rounded"
          placeholder="Description"
        />

        {/* Dropdown for category selection */}
        <select
          name="category_id"
          value={form.category_id}
          onChange={handleChange}
          className="w-full mb-4 p-2 border rounded"
        >
          <option value="">Select category</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        {/* File upload for image */}
        <input
          type="file"
          onChange={(e) => setImage(e.target.files[0])}
          className="mb-4 block w-full text-md text-white file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-md file:font-semibold file:bg-pink-50 file:text-pink-700 hover:file:bg-pink-100 file:cursor-pointer"
          accept='image/*'
        />

        {/* Show uploaded file name */}
        {image && (
          <p className="text-sm text-gray-100 mb-2">New image: {image.name}</p>
        )}

        {/* Buttons */}
        <div className="flex justify-end gap-2">
          <button onClick={handleSubmit} className="w-full py-2 bg-pink-500 text-white rounded-xl hover:bg-pink-700">Save</button>
          <button onClick={onClose} className="px-3 py-1 bg-gray-300 rounded-xl hover:bg-gray-400">Cancel</button>
          
        </div>
      </div>
    </div>
  );
}

export default ItemEditFormModal;
