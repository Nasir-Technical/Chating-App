import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import axios from 'axios';
import './chat.css';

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

  const sampleContacts = [
    'Sara Sanders',
    'Doris Diaz',
    'Dorothy Oliver',
    'Rebecca Fox',
    'Louisa McCoy',
    'Jasmine Freeman',
    'Marie Lucas',
  ];

  return (
    <div className="chat-app">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="profile">
            <div className="avatar">{username.charAt(0).toUpperCase()}</div>
            <div className="title">Chats</div>
            <button className="new-btn">+</button>
          </div>
          <div className="search">
            <input value={room} onChange={(e) => setRoom(e.target.value)} placeholder="Search or enter room" />
            <button onClick={joinRoom} className="join-btn">Join</button>
          </div>
        </div>

        <div className="contacts">
          {sampleContacts.map((c, i) => (
            <div className="contact" key={i}>
              <div className="c-avatar">{c.split(' ').map(p=>p[0]).slice(0,2).join('')}</div>
              <div className="c-info">
                <div className="c-name">{c}</div>
                <div className="c-last">Hey, what's up?</div>
              </div>
              <div className="c-time">12:35</div>
            </div>
          ))}
        </div>

        <div className="sidebar-bottom">
          <button className="icon-btn">●</button>
          <button className="icon-btn">◻</button>
          <button className="icon-btn">⚙</button>
        </div>
      </aside>

      <main className="chat-area">
        <header className="chat-header">
          <div className="peer">
            <div className="p-avatar">K</div>
            <div className="p-info">
              <div className="p-name">Kathy Gomez</div>
              <div className="p-status">Typing...</div>
            </div>
          </div>
          <div className="header-actions">
            <button className="call">📞</button>
          </div>
        </header>

        <section className="messages">
          {messages.length === 0 && <div className="empty-day">Today</div>}
          {messages.map((msg, idx) => {
            const isMe = msg.username === username;
            return (
              <div className={`message ${isMe ? 'outgoing' : 'incoming'}`} key={idx}>
                <div className="bubble">
                  <div className="msg-text">{msg.text}</div>
                  <div className="msg-time">{formatTime(msg.timestamp)}</div>
                </div>
              </div>
            );
          })}
        </section>

        <footer className="chat-input">
          <form onSubmit={handleSubmit} className="input-form">
            <button type="button" className="attach">📎</button>
            <input className="text-in" placeholder="Type a message" value={message} onChange={(e)=>setMessage(e.target.value)} />
            <button type="submit" className="send">Send</button>
            <button type="button" className="mic">🎤</button>
          </form>
        </footer>
      </main>
    </div>
  );
};

export default Chat;
