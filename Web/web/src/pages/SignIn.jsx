
import { useState } from "react";
import { useNavigate } from "react-router";

import bgImage from "../assets/pink-bg.jpeg";

function SignIn() {
  const navigate = useNavigate();

  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  // Validation functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateField = (name, value) => {
    let error = '';

    switch (name) {
      case 'email':
        if (!value.trim()) {
          error = 'Email is required';
        } else if (!validateEmail(value)) {
          error = 'Please enter a valid email address';
        }
        break;

      case 'password':
        if (!value) {
          error = 'Password is required';
        } else if (value.length < 6) {
          error = 'Password must be at least 6 characters';
        }
        break;

      default:
        break;
    }

    return error;
  };

  // Handle input changes with validation
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error message when user starts typing
    if (errorMessage) {
      setErrorMessage("");
    }
    
    // Validate field if it's been touched
    if (touched[name]) {
      const error = validateField(name, value);
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };

  // Handle field blur (when user leaves field)
  const handleBlur = (e) => {
    const { name, value } = e.target;
    
    setTouched(prev => ({ ...prev, [name]: true }));
    
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  // Validate all fields
  const validateAllFields = () => {
    const newErrors = {};
    
    Object.keys(formData).forEach(field => {
      const error = validateField(field, formData[field]);
      if (error) newErrors[field] = error;
    });

    setErrors(newErrors);
    setTouched({ email: true, password: true });

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Clear previous error
    setErrorMessage("");
    
    // Validate all fields
    if (!validateAllFields()) {
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("http://localhost:3000/users/sign-in", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        // Handle different types of server errors
        if (response.status === 401) {
          throw new Error("Invalid email or password");
        } else if (response.status === 404) {
          throw new Error("Account not found");
        } else if (response.status >= 500) {
          throw new Error("Server error. Please try again later");
        } else {
          throw new Error(data.error || data.message || "Sign in failed");
        }
      }

      if (!data.token) {
        throw new Error("Authentication failed. Please try again");
      }

      // ✅ Save JWT token and user info
      localStorage.setItem("token", data.token);
      if (data.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      }

      // ✅ Navigate to items page
      navigate("/items");
    } catch (err) {
      console.error("Login failed:", err);
      setErrorMessage(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to get input classes based on validation state
  const getInputClasses = (fieldName) => {
    const baseClasses = "shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline transition-colors";
    
    if (errors[fieldName] && touched[fieldName]) {
      return `${baseClasses} border-red-500 focus:border-red-500`;
    } else if (touched[fieldName] && !errors[fieldName] && formData[fieldName]) {
      return `${baseClasses} border-green-500 focus:border-green-500`;
    }
    return baseClasses;
  };

  // Check if form has any validation errors
  const hasErrors = Object.values(errors).some(error => error) || 
                    !formData.email.trim() || 
                    !formData.password.trim();

  return (
    <main
      style={{ backgroundImage: `url(${bgImage})` }}
      className="flex min-h-screen flex-col items-center justify-center bg-cover bg-center"
    >
      <div className="w-full max-w-md bg-pink-100 p-6 rounded-2xl shadow-lg">
        <h1 className="text-4xl font-bold mb-6 text-gray-600 text-center">Sign In</h1>
        
        <form onSubmit={handleSubmit} noValidate>
          {/* Email Field */}
          <div className="mb-4">
            <label htmlFor="email" className="block text-gray-700 font-bold mb-2">
              Email: <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter your email"
              className={getInputClasses('email')}
              required
              disabled={isLoading}
              autoComplete="email"
            />
            {errors.email && touched.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>

          {/* Password Field */}
          <div className="mb-4">
            <label htmlFor="password" className="block text-gray-700 font-bold mb-2">
              Password: <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter your password"
              className={getInputClasses('password')}
              required
              disabled={isLoading}
              autoComplete="current-password"
            />
            {errors.password && touched.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password}</p>
            )}
          </div>

          {/* Server Error Message */}
          {errorMessage && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-red-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-red-700 text-sm font-medium">{errorMessage}</p>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-between mb-4">
            <button
              type="submit"
              disabled={isLoading || hasErrors}
              className="bg-pink-500 hover:bg-pink-700 disabled:bg-pink-300 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-xl focus:outline-none focus:shadow-outline w-full transition-colors flex items-center justify-center"
            >
              {isLoading && (
                <svg className="w-4 h-4 mr-2 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25"></circle>
                  <path fill="currentColor" className="opacity-75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              )}
              {isLoading ? 'Signing In...' : 'Sign In'}
            </button>
            
            <button
              type="button"
              onClick={() => navigate("/")}
              disabled={isLoading}
              className="ml-4 bg-gray-300 hover:bg-gray-500 disabled:bg-gray-200 disabled:cursor-not-allowed text-black font-bold py-2 px-4 rounded-xl focus:outline-none focus:shadow-outline transition-colors"
            >
              Back
            </button>
          </div>
        </form>

        {/* Sign Up Link */}
        <div className="text-center">
          <span className="text-gray-600">Don't have an account? </span>
          <button 
            onClick={() => navigate('/sign-up')}
            className="text-pink-600 hover:text-pink-800 font-semibold underline"
            type="button"
            disabled={isLoading}
          >
            Sign Up
          </button>
        </div>

      </div>
    </main>
  );
}

export default SignIn;