import React, { useState, useEffect, useRef } from 'react';
import API from '../services/api';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { dracula } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { useNavigate } from 'react-router-dom'; // Import for navigation

const ChatBox = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isFinished, setIsFinished] = useState(false); 
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();
  
  const config = JSON.parse(localStorage.getItem('interviewConfig')) || { role: 'React', level: 'Beginner' };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (messages.length === 0) {
      handleSend("Let's start the interview.");
    }
  }, []);

  const handleSend = async (msgText) => {
    if (!msgText) return;

    const userMsg = { role: 'user', content: msgText };
    const newHistory = [...messages, userMsg];
    
    if(msgText !== "Let's start the interview.") {
        setMessages(prev => [...prev, userMsg]);
    }
    
    setInput('');
    setLoading(true);

    try {
      const response = await API.post('/chat', {
        role: config.role,
        level: config.level,
        message: msgText,
        history: messages
      });

      const aiReply = response.data.reply;
      const aiMsg = { role: 'ai', content: aiReply };
      setMessages(prev => [...prev, aiMsg]);

      // CHECK IF INTERVIEW IS OVER
      // If the AI reply contains "Final Interview Results", we disable the input
      if (aiReply.includes("Final Interview Results")) {
        setIsFinished(true);
      }

    } catch (error) {
      console.error("Error:", error);
      setMessages(prev => [...prev, { role: 'ai', content: "⚠️ Error connecting to server." }]);
    }
    setLoading(false);
  };

  const handleRestart = () => {
    setMessages([]);
    setIsFinished(false);
    navigate('/');
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white p-4">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-4 px-2">
        <h2 className="text-xl font-bold text-blue-400">
          {config.role} Interview ({config.level})
        </h2>
        {isFinished && (
          <button 
            onClick={handleRestart}
            className="bg-red-600 hover:bg-red-500 text-white px-4 py-1 rounded shadow-lg animate-bounce"
          >
            🔄 Start New Interview
          </button>
        )}
      </div>

      {/* CHAT AREA */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-4 p-4 border border-gray-700 rounded bg-gray-800">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`p-3 rounded-lg max-w-xs lg:max-w-3xl ${msg.role === 'user' ? 'bg-blue-600' : 'bg-gray-700 text-gray-100'}`}>
              <strong className="block text-xs mb-1 text-gray-400 uppercase">{msg.role === 'ai' ? 'Interviewer' : 'You'}</strong>
              <div className="prose prose-invert max-w-none text-sm">
                <ReactMarkdown
                  components={{
                    code({node, inline, className, children, ...props}) {
                      const match = /language-(\w+)/.exec(className || '')
                      return !inline && match ? (
                        <SyntaxHighlighter style={dracula} language={match[1]} PreTag="div" {...props}>
                          {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                      ) : (
                        <code className={`${className} bg-gray-800 px-1 rounded`} {...props}>{children}</code>
                      )
                    }
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
        {loading && <div className="text-gray-400 text-sm animate-pulse ml-2">AI is typing...</div>}
        <div ref={messagesEndRef} />
      </div>

      {/* INPUT AREA */}
      {!isFinished ? (
        <div className="flex gap-2">
          <input 
            className="flex-1 p-3 rounded bg-gray-800 border border-gray-600 focus:outline-none focus:border-blue-500 text-white"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend(input)}
            placeholder="Type your answer..."
            disabled={loading}
          />
          <button 
            className="bg-green-600 px-6 py-2 rounded font-bold hover:bg-green-500 disabled:opacity-50 text-white"
            onClick={() => handleSend(input)}
            disabled={loading}
          >
            Send
          </button>
        </div>
      ) : (
        <div className="text-center p-4 bg-gray-800 rounded border border-gray-600 text-green-400 font-bold">
           🏁 Interview Complete! Check your Report Card above.
        </div>
      )}
    </div>
  );
};

export default ChatBox;