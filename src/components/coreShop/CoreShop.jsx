import { useState } from 'react';
import MadeCoresList from './MadeCoresList';
import CoreComponentForm from './CoreComponentForm';

import './CoreShop.css';

const CoreShop = () => {
  const [activeTab, setActiveTab] = useState('view');

  return (
    <div className="core-shop">
      <div className="core-shop-header">
        <h2>Core Shop Module</h2>
        <div className="tab-buttons">
          <button 
            className={activeTab === 'view' ? 'active' : ''}
            onClick={() => setActiveTab('view')}
          >
            View Required Cores
          </button>
          <button 
            className={activeTab === 'create' ? 'active' : ''}
            onClick={() => setActiveTab('create')}
          >
            Create Core
          </button>
        </div>
      </div>

      <div className="core-shop-content">
        {activeTab === 'view' && <MadeCoresList />}
        {activeTab === 'create' && <CoreComponentForm />}
      </div>
    </div>
  );
};

export default CoreShop;