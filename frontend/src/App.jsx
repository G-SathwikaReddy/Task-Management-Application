import React, { useState, useEffect } from 'react';
import './App.css';
import Signup from './signup';
import Login from './login';
import Dashboard from './dashboard';
import Projects from './projects';
import Tasks from './tasks';

function App() {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('login');

  // Check if user is already logged in
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
      setCurrentPage('dashboard');
    }
  }, []);

  const handleLogout = () => {
    setUser(null);
    setCurrentPage('login');
    localStorage.removeItem('user');
  };

  // If no user, show auth pages
  if (!user) {
    return (
      <div className="auth-container">
        {currentPage === 'login' ? (
          <>
            <Login setUser={(userData) => {
              setUser(userData);
              localStorage.setItem('user', JSON.stringify(userData));
              setCurrentPage('dashboard');
            }} />
            <p className="auth-toggle">
              Don't have an account? 
              <button onClick={() => setCurrentPage('signup')}>Sign up</button>
            </p>
          </>
        ) : (
          <>
            <Signup setUser={(userData) => {
              setUser(userData);
              localStorage.setItem('user', JSON.stringify(userData));
              setCurrentPage('dashboard');
            }} />
            <p className="auth-toggle">
              Already have an account? 
              <button onClick={() => setCurrentPage('login')}>Log in</button>
            </p>
          </>
        )}
      </div>
    );
  }

  // Main app with navigation
  return (
    <div className="app">
      <header className="navbar">
        <div className="navbar-left">
          <h1 className="logo">📋 Task Management Application</h1>
        </div>
        <nav className="navbar-center">
          <button 
            className={`nav-button ${currentPage === 'dashboard' ? 'active' : ''}`}
            onClick={() => setCurrentPage('dashboard')}
          >
            📊 Dashboard
          </button>
          <button 
            className={`nav-button ${currentPage === 'projects' ? 'active' : ''}`}
            onClick={() => setCurrentPage('projects')}
          >
            📁 Projects
          </button>
          <button 
            className={`nav-button ${currentPage === 'tasks' ? 'active' : ''}`}
            onClick={() => setCurrentPage('tasks')}
          >
            ✓ Tasks
          </button>
        </nav>
        <div className="navbar-right">
          <div className="user-info">
            <span className="user-name">{user.name}</span>
            <span className={`badge badge-${user.role.toLowerCase()}`}>
              {user.role}
            </span>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      <main className="main-content">
        {currentPage === 'dashboard' && <Dashboard user={user} />}
        {currentPage === 'projects' && <Projects user={user} />}
        {currentPage === 'tasks' && <Tasks user={user} />}
      </main>
    </div>
  );
}

export default App;
