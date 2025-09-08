import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, requiredRoles = [] }) => {
  const [userRoles, setUserRoles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserRoles = async () => {
      const currentUser = localStorage.getItem('user');
      if (currentUser) {
        try {
          const response = await fetch('http://69.62.80.180:5001/api/manageusers');
          if (response.ok) {
            const users = await response.json();
            const user = users.find(u => u.username === currentUser);
            if (user && user.roles) {
              setUserRoles(JSON.parse(user.roles));
            } else {
              setUserRoles(['Admin']);
            }
          }
        } catch (error) {
          setUserRoles(['Admin']);
        }
      }
      setLoading(false);
    };
    fetchUserRoles();
  }, []);

  if (loading) return <div>Loading...</div>;

  const hasAccess = userRoles.includes('Admin') || 
    requiredRoles.some(role => userRoles.includes(role));

  return hasAccess ? children : <Navigate to="/dashboard" replace />;
};

export default ProtectedRoute;