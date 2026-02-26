import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './components/login';
import Signup from './components/signup';
import Chat from './components/chat_custom';

const App = () => {
  return (
    <>
    <Router>
      <Routes>
        <Route path="/" element={<Signup />} /> {/* Yeh line add ki */}
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/chat" element={<Chat />} />
      </Routes>
    </Router>
    </>
  );
};

export default App;
