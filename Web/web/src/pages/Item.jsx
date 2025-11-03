import { useParams, useNavigate } from 'react-router';
import { useEffect, useState } from 'react';
import ItemFormModal from '../components/ItemEditFormModal';

function Item() {
  const { id } = useParams(); // Get item ID from URL
  const navigate = useNavigate(); // For navigation
  
  const [item, setItem] = useState(null); // Holds item details
  const [showForm, setShowForm] = useState(false); // Toggle edit form modal
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false); // Toggle delete confirmation modal
  const [showSuccess, setShowSuccess] = useState(false); // Toggle success modal after editing
  const [deleteSuccess, setDeleteSuccess] = useState(false); // Toggle success modal after deleting
  const [notification, setNotification] = useState(null); // For copy-on-write notifications
  const [error, setError] = useState(null);

  // Show notification helper
  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Fetch item by ID with authentication
  const fetchItem = async () => {
    try {
      const token = localStorage.getItem("token");
      
      if (!token) {
        setError("You must be logged in to view items.");
        navigate("/sign-in");
        return;
      }

      const response = await fetch(`http://localhost:3000/items/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`, // ✅ Add JWT token
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("token");
          navigate("/sign-in");
          throw new Error("Session expired - Please log in again.");
        }
        if (response.status === 404) {
          throw new Error("Item not found");
        }
        throw new Error("Failed to fetch item");
      }

      const data = await response.json();
      setItem(data);
      setError(null);
    } catch (err) {
      console.error('Error fetching item:', err);
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchItem();
  }, [id]);

  // Handle item update with authentication and copy-on-write
  const handleEdit = async (formData) => {
    try {
      const token = localStorage.getItem("token");
      
      if (!token) {
        navigate("/sign-in");
        return;
      }

      const response = await fetch(`http://localhost:3000/items/${id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`, // ✅ Add JWT token
        },
        body: formData,
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("token");
          navigate("/sign-in");
          return;
        }
        throw new Error("Failed to update item");
      }

      const result = await response.json();
      
      // Handle copy-on-write response
      if (result.action === 'copied') {
        showNotification(
          '✨ Personal copy created! You can now customize this item without affecting others.',
          'success'
        );
        // Refresh the item to show the new copy
        fetchItem();
      } else if (result.action === 'updated') {
        showNotification('✅ Item updated successfully!', 'success');
        // Refresh the item data
        fetchItem();
      }
      
      setShowForm(false); // Close modal
    } catch (error) {
      console.error('Error updating item:', error);
      setError(error.message);
    }
  };

  // Delete item with authentication
  const confirmDelete = async () => {
    try {
      const token = localStorage.getItem("token");
      
      if (!token) {
        navigate("/sign-in");
        return;
      }

      const response = await fetch(`http://localhost:3000/items/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`, // ✅ Add JWT token
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          localStorage.removeItem("token");
          navigate("/sign-in");
          return;
        }
        if (response.status === 403) {
          setError("You can only delete your own items. Default items cannot be deleted.");
          setShowDeleteConfirm(false);
          return;
        }
        throw new Error("Failed to delete item");
      }

      setShowDeleteConfirm(false);   // Close confirmation modal
      setDeleteSuccess(true);        // Show deletion success modal
    } catch (error) {
      console.error('Error deleting item:', error);
      setError(error.message);
      setShowDeleteConfirm(false);
    }
  };

  // Loading or error states
  if (error && !item) {
    return (
      <div className="bg-indigo-100 h-screen items-center flex">
        <div className="max-w-md mx-auto p-6 bg-red-100 rounded-xl shadow">
          <p className="text-red-700 mb-4">{error}</p>
          <button
            onClick={() => navigate('/items')}
            className="px-4 py-2 bg-pink-500 text-white rounded hover:bg-pink-600"
          >
            ← Back to Items
          </button>
        </div>
      </div>
    );
  }

  if (!item) return <p className="p-4">Loading...</p>; // Show loading state

  return (
    <div className="bg-stone-800 h-screen items-center flex">
      {/* Notification bar */}
      {notification && (
        <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
        } text-white`}>
          {notification.message}
        </div>
      )}

      {/* Error bar */}
      {error && item && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-lg shadow-lg bg-red-500 text-white">
          {error}
        </div>
      )}

      {/* Main Card */}
      <div className="max-w-md mx-auto items-center p-6 justify-content-center bg-pink-100 rounded-xl shadow relative">
        {/* Item type indicator */}
        {item.item_type && (
          <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-medium ${
            item.item_type === 'default' 
              ? 'bg-blue-200 text-blue-800' 
              : 'bg-green-200 text-green-800'
          }`}>
            {item.item_type === 'default' ? '📋' : '👤'}
          </div>
        )}

        <img src={`http://localhost:3000/public/${item.image_filename}`} alt={item.name} className="w-full object-cover rounded mb-4 rounded-2xl" />
        <h1 className="text-2xl font-bold text-pink-600 mb-2">{item.name}</h1>
        <p className="text-gray-700 mb-2">{item.description}</p>
        <span className="text-sm bg-pink-400 px-3 py-1 rounded-xl">{item.category}</span>
        
        {/* Info note for default items */}
        {item.item_type === 'default' && (
          <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded text-sm">
            <p className="text-blue-700">
              💡 Editing will create your personal copy
            </p>
          </div>
        )}
        
        {/* Action Buttons */}
        <div className="flex justify-between mt-4">
          <div className="flex gap-2">
            <button onClick={() => navigate('/items')} className="px-4 py-2 bg-gray-400 rounded-xl hover:bg-gray-300">←</button>
            <button onClick={() => setShowForm(true)} className="px-4 py-2 bg-pink-500 text-white rounded-xl hover:bg-pink-600">Edit</button>
          </div>
          {/* Only show delete button for personal items */}
          {item.item_type !== 'default' && (
            <button onClick={() => setShowDeleteConfirm(true)} className="px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700">Delete</button>
          )}
        </div>
      </div>
      {/* Edit Modal */}
      {showForm && (
        <ItemFormModal
          initialData={item}
          onClose={() => setShowForm(false)}
          onSubmit={handleEdit}
        />
      )}

      {/* Delete Confirmation Modal - Only show for personal items */}
      {showDeleteConfirm && item.item_type !== 'default' && (
        <div className="fixed inset-0 bg-gray-500/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-96 relative">
            <button onClick={() => setShowDeleteConfirm(false)} className="absolute top-2 right-3 text-gray-500 text-xl font-bold">&times;</button>
            <h2 className="text-xl font-semibold text-red-600 mb-4">Confirm Deletion</h2>
            <p className="mb-6 text-gray-800">Are you sure you want to delete this personal item?</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowDeleteConfirm(false)} className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">Cancel</button>
              <button onClick={confirmDelete} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Success Modal - Removed since we now use notifications */}

      {/* Delete Success Modal */}
      {deleteSuccess && (
        <div className="fixed inset-0 bg-gray-500/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-[90%] max-w-sm text-center">
            <h2 className="text-xl font-bold mb-2 text-pink-500">Item Deleted</h2>
            <p className="text-gray-700 mb-4">Your personal item was removed successfully.</p>
            <button
              onClick={() => navigate('/items')}
              className="bg-pink-500 text-white px-4 py-2 rounded hover:bg-pink-700"
            >
              Back to All Items
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
export default Item;