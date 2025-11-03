
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

import Header from "../components/Header";
import ItemFilter from "../components/ItemFilter";
import ItemList from "../components/ItemList";
import NewItemForm from "../components/NewItemForm";
import LogoutBtn from "../components/LogoutBtn";

function AllItems() {
  const navigate = useNavigate();
  
  // State for items, selected category, form modal visibility, and error
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(null);
  const [notification, setNotification] = useState(null);

  // Show notification helper
  const showNotification = (message, type = 'info') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Fetch items with token
  const fetchItems = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("You must be logged in to view items.");
        navigate("/sign-in");
        return;
      }

      const res = await fetch("http://localhost:3000/items", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        if (res.status === 401) {
          localStorage.removeItem("token");
          navigate("/sign-in");
          throw new Error("Session expired - Please log in again.");
        }
        throw new Error("Failed to fetch items.");
      }

      const data = await res.json();

      if (selected) {
        // Filter items by category
        const filtered = data.filter((item) => item.category === selected);
        setItems(filtered);
      } else {
        setItems(data);
      }
      setError(null); // Clear any previous errors
    } catch (err) {
      setError(err.message);
    }
  };

  // Handle item updates (for copy-on-write notifications)
  const handleItemUpdate = (response) => {
    if (response.action === 'copied') {
      showNotification(
        'Personal copy created! You can now customize this item without affecting others.',
        'success'
      );
    } else if (response.action === 'updated') {
      showNotification('Item updated successfully!', 'success');
    }
    fetchItems(); // Refresh the list
  };

  // Fetch whenever filter changes
  useEffect(() => {
    fetchItems();
  }, [selected]);

  return (
    <div className="bg-stone-800 min-h-screen">
      <Header />

      {/* Notification bar */}
      {notification && (
        <div className={`fixed top-20 left-1/2 transform -translate-x-1/2 z-50 px-6 py-3 rounded-lg shadow-lg ${
          notification.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
        } text-white`}>
          {notification.message}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mx-10 mt-4">
          {error}
        </div>
      )}

      {/* Top bar: Filter + Add Item button */}
      <div className="flex justify-between mt-6 px-10 max-w-7xl m-auto items-center">
        <ItemFilter selected={selected} onChange={setSelected} className="items-center" />
        <button
          onClick={() => setShowForm(true)}
          className="bg-pink-600 text-white px-4 py-2 rounded-lg text-lg shadow hover:bg-pink-700"
        >
          + Add Item
        </button>

        <LogoutBtn />

        {/* Modal for adding new item */}
        {showForm && (
          <NewItemForm
            onClose={() => setShowForm(false)}
            onSuccess={() => {
              fetchItems();
              showNotification('Item added successfully!', 'success');
            }}
          />
        )}
      </div>

      {/* Item list */}
      <ItemList 
        items={items} 
        onItemUpdate={handleItemUpdate}
      />
    </div>
  );
}

export default AllItems;