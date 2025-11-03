// Component: ItemList
// Purpose: Display a list of items from the backend

import { Link } from 'react-router';
function ItemList({ items }) {
  return (
    <>
    <div className="p-10 max-w-7xl grid grid-cols-1 md:grid-cols-3 gap-6 m-auto">
      
      {items.map(item => ( // Map each item to a card
      // Link to the item detail page with the item id
        <Link to={`/items/${item.id}`} key={item.id}> 
          <div className="bg-white p-4 shadow rounded-2xl hover:bg-pink-100">
            <img
              src={`http://localhost:3000/public/${item.image_filename}`}
              alt={item.name}
              className="h-60 w-full object-cover mb-2 rounded-2xl"
            />
            <h2 className="text-xl font-semibold text-pink-500">{item.name}</h2>
            <span className="text-sm bg-pink-400 rounded-xl px-2 py-1">
              {item.category}
            </span>
          </div>
        </Link>
      ))}
    </div>
    </>
  );
}

export default ItemList;
