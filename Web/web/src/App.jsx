// Import routing components from react-router
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
// Import page components
import AllItems from './pages/AllItems';
import Item from './pages/Item';
import Home from './pages/Home';
import SignUp from './pages/SignUp';
import SignIn from './pages/SignIn';  

// Global styles
import './App.css';

// Simple auth check component
function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/sign-in" replace />;
}

function App() {
  return (
    <>
      {/* Wrap the app in the router to enable navigation */}
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/sign-up" element={<SignUp />} />
          <Route path="/sign-in" element={<SignIn />} />  
          
          {/* Protected routes */}
          <Route path="/items" element={
            <ProtectedRoute>
              <AllItems />
            </ProtectedRoute>
          } />
          
          <Route path="/items/:id" element={
            <ProtectedRoute>
              <Item />
            </ProtectedRoute>
          } />

          <Route path="/all-items" element={
            <ProtectedRoute>
              <AllItems />
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;