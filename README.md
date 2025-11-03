🎀 My Fashion Catalog App

A full-stack web application for managing a personal item collection.
Built with React (frontend), Express.js (backend), and MySQL (database).

📦 Features

User authentication (Sign Up / Sign In with JWT)
Personalized dashboard: "Welcome to your collection, <first_name>"
CRUD operations for items (Add, View, Update, Delete)
Category filtering
Image upload for items

🛠️ Tech Stack
Frontend: React, TailwindCSS, React Router
Backend: Express.js, JWT, Multer, MySQL
Database: MySQL

🚀 Setup Instructions
1️⃣ Backend Setup

Navigate to backend folder:
cd API

Install dependencies:
npm install

Import the database schema:
fashion_catalog.sql

Start the backend:
nodemon server.js

Server will run at: http://localhost:3000

2️⃣ Frontend Setup

Navigate to frontend folder:

cd web

Install dependencies:
npm install

Start the development server:
npm run dev

React app will run at: http://localhost:5173

3️⃣ Usage

Visit http://localhost:5173 in your browser

Sign up as a new user

Sign in with your email and password

Add, view, edit, and delete your personal collection items

📁 Folder Structure
CzaraCascalla-Final-Project/
│
├── API/
│   ├── routes/          # Express routes (users, items, categories)
│   ├── middleware/      # JWT auth
│   ├── middleware/      # JWT auth
    ├── public/          # Static assets
│   ├── storage.js       # Multer image upload setup
│   ├── db.js            # MySQL connection
│   ├── server.js        # Express app entry point
│   └── .env             # Environment variables
│
├── Web/web/
│   ├── src/
│   │   ├── assets/      # Background image
│   │   ├── pages/       # React pages (SignIn, SignUp, AllItems, Item, Home)
│   │   ├── components/  # Reusable components (Header, ItemList, etc.)
│   │   └── App.jsx      # React Router setup
│   └── vite.config.js   # Vite config
│
└── README.md

🔑 Default Credentials

Sign up to create your own account

Each user only sees default items. When they do CRUD, items will make a new copy in the catalog.
Adding an item adds it to the catalog.