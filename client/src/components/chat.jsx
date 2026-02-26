import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import axios from 'axios';
import { Button, Container, TextField, Box, Typography, Paper, Divider, Avatar } from '@mui/material';
// import SendIcon from '@mui/icons-material/Send';

const Chat = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { username } = location.state || { username: 'User' };
  const [socket, setSocket] = useState(null);
  const [message, setMessage] = useState('');
  const [room, setRoom] = useState('');
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const newSocket = io('http://localhost:3000');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('Connected with socket ID:', newSocket.id);
    });

    newSocket.on('receive-message', (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => newSocket.disconnect();
  }, []);

  const joinRoom = async () => {
    if (socket && room) {
      socket.emit('joinRoom', { room });
      try {
        const res = await axios.get(`http://localhost:3000/api/messages/${room}`);
        setMessages(res.data);
      } catch (err) {
        console.error('Error fetching messages:', err);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (socket && message) {
      socket.emit('message', { room, username, text: message });
      setMessages((prev) => [...prev, { username, text: message, timestamp: new Date().toISOString() }]);
      setMessage('');
    }
  };

  const formatTime = (ts) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <Box sx={{ display: 'flex', height: '100vh', backgroundColor: '#121212' }}>
      {/* Sidebar */}
      <Paper sx={{ width: 280, backgroundColor: '#1e1e1e', color: '#fff', p: 2, borderRadius: 0 }}>
        <Typography variant="h6" gutterBottom>Rooms</Typography>
        <TextField
          fullWidth
          variant="outlined"
          label="Enter Room"
          value={room}
          onChange={(e) => setRoom(e.target.value)}
          sx={{ mb: 2, input: { color: '#fff' }, label: { color: '#aaa' } }}
        />
        <Button fullWidth variant="contained" onClick={joinRoom}>Join Room</Button>
        <Typography variant="body2" sx={{ mt: 3, mb: 2 }}>Logged in as: <strong>{username}</strong></Typography>
        <Button fullWidth variant="outlined" color="error" onClick={() => navigate('/login')}>Logout</Button>
      </Paper>

      {/* Chat Area */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#181818' }}>
        <Paper sx={{ flex: 1, overflowY: 'auto', p: 2, backgroundColor: '#181818', color: '#fff' }}>
          {messages.map((msg, idx) => {
            const isMe = msg.username === username;
            return (
              <Box key={idx} sx={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', mb: 2 }}>
                <Paper
                  sx={{
                    maxWidth: '60%',
                    p: 1.5,
                    backgroundColor: isMe ? '#005c4b' : '#333',
                    color: '#fff',
                    borderRadius: 3,
                  }}
                >
                  <Typography variant="body2" fontWeight="bold">{msg.username}</Typography>
                  <Typography variant="body1">{msg.text}</Typography>
                  <Typography variant="caption" sx={{ opacity: 0.7 }}>{formatTime(msg.timestamp)}</Typography>
                </Paper>
              </Box>
            );
          })}
        </Paper>

        {/* Input */}
        <Box sx={{ p: 2, backgroundColor: '#1e1e1e' }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10 }}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Type a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              sx={{ input: { color: '#fff' } }}
            />
            <Button type="submit" variant="contained">Send</Button>
          </form>
        </Box>
      </Box>
    </Box>
  );
};

export default Chat;