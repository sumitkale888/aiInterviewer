import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import SetupForm from './components/SetupForm';
import ChatBox from './components/ChatBox';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<SetupForm />} />
        <Route path="/chat" element={<ChatBox />} />
      </Routes>
    </Router>
  );
}

export default App;