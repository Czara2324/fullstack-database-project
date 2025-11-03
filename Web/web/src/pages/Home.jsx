import { Link } from 'react-router';

import bgImage from '../assets/pink-bg.jpeg';

function Home() {
    return (
        <>
        <main style={{ backgroundImage: `url(${bgImage})` }} className="flex min-h-screen flex-col items-center justify-center p-24 bg-cover bg-center">
            <div className="text-xl bg-pink-100 p-12 rounded-2xl shadow-lg flex flex-col items-center ">
            <h1 className="text-4xl font-bold mb-4 text-gray-600">Welcome Pretty Girl!</h1>
            <div >
                <h3 className="text-2xl mb-4 text-pink-500">Start Your Fashion Catalog</h3>
                <div className="flex justify-center space-x-4">
                    <Link to="/sign-up" className="bg-pink-500 hover:bg-pink-700 text-white font-bold py-2 px-4 rounded-xl focus:outline-none focus:shadow-outline">
                        Sign Up
                    </Link>
                    <Link to="/sign-in" className="bg-pink-500 hover:bg-pink-700 text-white font-bold py-2 px-4 rounded-xl focus:outline-none focus:shadow-outline">
                        Sign In
                    </Link>
                </div>
            </div>
            </div>
        </main>
        </>
    );
}

export default Home;