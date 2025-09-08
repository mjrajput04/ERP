import { useLocation } from 'react-router-dom';

const GenericPage = () => {
  const location = useLocation();
  const pageName = location.pathname.replace('/', '').replace('-', ' ');
  const title = pageName.charAt(0).toUpperCase() + pageName.slice(1);

  return (
    <div>
      <h2>{title}</h2>
      <p>This is the {title} page. Content will be implemented here.</p>
      <div style={{ background: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginTop: '1rem' }}>
        <h3>Coming Soon</h3>
        <p>This module is under development and will be available soon.</p>
      </div>
    </div>
  );
};

export default GenericPage;