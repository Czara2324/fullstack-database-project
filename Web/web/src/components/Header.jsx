import { useState, useEffect } from "react";

// Header component
function Header() {
    // useState hook to manage the first name state
    const [firstName, setFirstName]= useState('');
    
    // useEffect hook to retrieve user data from localStorage when the component mounts
    // This is used to display a personalized greeting in the header
    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            const user = JSON.parse(userData);
            setFirstName(user.first_name);
        }
    }, []);

    return (
        // Header section with a welcome message
        // If firstName is available, it greets the user; otherwise, it shows a generic welcome message
        <div className="bg-pink-400 text-white p-6">
            <h1 className = "font-jua text-5xl text-center" >
                {/* Conditional rendering for personalized greeting */}
                { firstName ? `Welcome to your Collection, ${firstName}!` : 'Welcome to Fashion Catalog'}</h1>
        </div>
    );
}

export default Header;