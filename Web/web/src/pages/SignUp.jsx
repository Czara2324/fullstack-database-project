import { useState } from 'react';
import { useNavigate } from 'react-router';

import bgImage from '../assets/pink-bg.jpeg';

function SignUp() {
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [touched, setTouched] = useState({});

    // Validation functions
    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const validatePassword = (password) => {
        // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/;
        return passwordRegex.test(password);
    };

    const validateName = (name) => {
        return name.trim().length >= 2 && /^[a-zA-Z\s'-]+$/.test(name);
    };

    // Real-time validation
    const validateField = (name, value) => {
        let error = '';

        switch (name) {
            case 'first_name':
                if (!value.trim()) {
                    error = 'First name is required';
                } else if (!validateName(value)) {
                    error = 'First name must be at least 2 characters and contain only letters';
                }
                break;

            case 'last_name':
                if (!value.trim()) {
                    error = 'Last name is required';
                } else if (!validateName(value)) {
                    error = 'Last name must be at least 2 characters and contain only letters';
                }
                break;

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
                } else if (!validatePassword(value)) {
                    error = 'Password must be at least 8 characters with uppercase, lowercase, and number';
                }
                break;

            case 'confirmPassword':
                if (!value) {
                    error = 'Please confirm your password';
                } else if (value !== formData.password) {
                    error = 'Passwords do not match';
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
        
        // Validate field if it's been touched
        if (touched[name]) {
            const error = validateField(name, value);
            setErrors(prev => ({ ...prev, [name]: error }));
        }

        // Special case for confirmPassword - validate if password changes
        if (name === 'password' && touched.confirmPassword) {
            const confirmError = formData.confirmPassword !== value ? 'Passwords do not match' : '';
            setErrors(prev => ({ ...prev, confirmPassword: confirmError }));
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
        setTouched({
            first_name: true,
            last_name: true,
            email: true,
            password: true,
            confirmPassword: true
        });

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateAllFields()) {
            return;
        }

        setIsSubmitting(true);
        
        try {
            const response = await fetch('http://localhost:3000/users/sign-up', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    first_name: formData.first_name,
                    last_name: formData.last_name,
                    email: formData.email,
                    password: formData.password
                })
            });

            const data = await response.json();

            if (response.ok) {
                // Success - redirect to sign-in or show success message
                alert('Account created successfully! Please sign in.');
                navigate('/sign-in');
            } else {
                // Handle server errors
                if (data.message) {
                    alert(data.message);
                } else {
                    alert('An error occurred during sign up. Please try again.');
                }
            }
        } catch (error) {
            console.error('Sign up error:', error);
            alert('Network error. Please check your connection and try again.');
        } finally {
            setIsSubmitting(false);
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

    return (
        <main 
            style={{ backgroundImage: `url(${bgImage})` }} 
            className="flex width min-h-screen flex-col items-center justify-center bg-cover bg-center">
            
            <div className="w-full max-w-md bg-pink-100 p-6 rounded-2xl shadow-lg">
                <h1 className="text-4xl font-bold mb-4 text-gray-600 text-center">Sign Up</h1>
                
                <form onSubmit={handleSubmit} noValidate>
                    {/* First Name */}
                    <div className="mb-4">
                        <label htmlFor="first_name" className="block text-gray-700 font-bold mb-2">
                            First Name: <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="first_name"
                            name="first_name"
                            value={formData.first_name}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="First Name"
                            className={getInputClasses('first_name')}
                            required
                            minLength="2"
                            pattern="[a-zA-Z\s'-]+"
                            title="First name must contain only letters, spaces, hyphens, and apostrophes"
                        />
                        {errors.first_name && touched.first_name && (
                            <p className="text-red-500 text-sm mt-1">{errors.first_name}</p>
                        )}
                    </div>

                    {/* Last Name */}
                    <div className="mb-4">
                        <label htmlFor="last_name" className="block text-gray-700 font-bold mb-2">
                            Last Name: <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            id="last_name"
                            name="last_name"
                            value={formData.last_name}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="Last Name"
                            className={getInputClasses('last_name')}
                            required
                            minLength="2"
                            pattern="[a-zA-Z\s'-]+"
                            title="Last name must contain only letters, spaces, hyphens, and apostrophes"
                        />
                        {errors.last_name && touched.last_name && (
                            <p className="text-red-500 text-sm mt-1">{errors.last_name}</p>
                        )}
                    </div>

                    {/* Email */}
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
                            placeholder="Email"
                            className={getInputClasses('email')}
                            required
                            pattern="[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$"
                            title="Please enter a valid email address"
                        />
                        {errors.email && touched.email && (
                            <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                        )}
                    </div>

                    {/* Password */}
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
                            placeholder="Password"
                            className={getInputClasses('password')}
                            required
                            minLength="8"
                            pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}"
                            title="Password must be at least 8 characters with uppercase, lowercase, and number"
                        />
                        {errors.password && touched.password && (
                            <p className="text-red-500 text-sm mt-1">{errors.password}</p>
                        )}
                        <div className="text-xs text-gray-600 mt-1">
                            Must be 8+ characters with uppercase, lowercase, and number
                        </div>
                    </div>

                    {/* Confirm Password */}
                    <div className="mb-6">
                        <label htmlFor="confirmPassword" className="block text-gray-700 font-bold mb-2">
                            Confirm Password: <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            placeholder="Confirm Password"
                            className={getInputClasses('confirmPassword')}
                            required
                        />
                        {errors.confirmPassword && touched.confirmPassword && (
                            <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>
                        )}
                    </div>

                    {/* Buttons */}
                    <div className="flex justify-between">
                        <button
                            type="submit"
                            disabled={isSubmitting || Object.values(errors).some(error => error)}
                            className="bg-pink-500 hover:bg-pink-700 disabled:bg-pink-300 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-xl focus:outline-none focus:shadow-outline w-full transition-colors"
                        >
                            {isSubmitting ? 'Creating Account...' : 'Sign Up'}
                        </button>
                        
                        <button 
                            type="button" 
                            onClick={() => navigate('/')}
                            className="ml-4 bg-gray-300 hover:bg-gray-500 text-black font-bold py-2 px-4 rounded-xl focus:outline-none focus:shadow-outline transition-colors"
                            disabled={isSubmitting}
                        >
                            Back
                        </button>
                    </div>
                </form>

                {/* Sign In Link */}
                <div className="text-center mt-4">
                    <span className="text-gray-600">Already have an account? </span>
                    <button 
                        onClick={() => navigate('/sign-in')}
                        className="text-pink-600 hover:text-pink-800 font-semibold underline"
                        type="button"
                    >
                        Sign In
                    </button>
                </div>
            </div>
        </main>
    );
}

export default SignUp;