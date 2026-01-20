import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SetupForm = () => {
  const [role, setRole] = useState('React');
  const [level, setLevel] = useState('Beginner');
  const navigate = useNavigate();

  const handleStart = () => {
    // Save to localStorage or pass via state
    localStorage.setItem('interviewConfig', JSON.stringify({ role, level }));
    navigate('/chat');
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
      <div className="bg-gray-800 p-8 rounded-xl shadow-lg w-96">
        <h2 className="text-2xl font-bold mb-6 text-center text-blue-400">🚀 Interview Setup</h2>
        
        <label className="block mb-2 text-gray-300">Choose Role:</label>
        <select 
          className="w-full p-2 mb-4 bg-gray-700 rounded border border-gray-600"
          value={role} 
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="React">React Developer</option>
          <option value="FastAPI">FastAPI Developer</option>
          <option value="Python">Python Developer</option>
        </select>

        <label className="block mb-2 text-gray-300">Choose Level:</label>
        <select 
          className="w-full p-2 mb-6 bg-gray-700 rounded border border-gray-600"
          value={level} 
          onChange={(e) => setLevel(e.target.value)}
        >
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>

        <button 
          onClick={handleStart}
          className="w-full bg-blue-600 hover:bg-blue-500 py-2 rounded font-bold transition"
        >
          Start Interview
        </button>
      </div>
    </div>
  );
};

export default SetupForm;