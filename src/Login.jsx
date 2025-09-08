import { useState } from 'react';
import './Login.css';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      // Check against manage users from API
      try {
        const manageUsersResponse = await fetch('http://69.62.80.180:5001/api/manageusers');
        if (manageUsersResponse.ok) {
          const manageUsers = await manageUsersResponse.json();
          const user = manageUsers.find(u => 
            u.username.toLowerCase() === username.toLowerCase() && 
            u.password === password
          );
          
          if (user) {
            onLogin(user.username);
            return;
          }
        }
      } catch (manageUserError) {
        setError('Backend server not available');
        setIsLoading(false);
        return;
      }
      
      // If user not found in manage users
      setError('Invalid credentials');
    } catch (err) {
      setError('Connection error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-left">
          <h2>Login</h2>
          
          <form onSubmit={handleSubmit}>
            {error && <div className="error-message">{error}</div>}
            
            <div className="input-group">
              <div className="input-wrapper">
                <input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
                <svg className="input-icon" viewBox="0 0 24 24">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
              </div>
            </div>
            
            <div className="input-group">
              <div className="input-wrapper">
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <svg className="input-icon" viewBox="0 0 24 24">
                  <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
                </svg>
              </div>
            </div>
            
            <button type="submit" className="login-btn" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Login'}
            </button>
          </form>
          
          <p className="signup-text">
           Developed by <a href='https://technovatechnologies.com/'>Technova Technologies</a>
          </p>
        </div>
        
        <div className="login-right">
          <div className="welcome-content">
            <h1>VATSAL</h1>
            <h2>Metal Casting</h2>
            <p>Erp Solution</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;