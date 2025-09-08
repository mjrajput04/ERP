import { useState, useEffect } from 'react';
import { coreShopService } from '../../services/coreShopService';

const MadeCoresList = () => {
  const [madeCores, setMadeCores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    partId: '',
    coreName: '',
    productionDate: ''
  });

  useEffect(() => {
    fetchMadeCores();
  }, []);

  const fetchMadeCores = async () => {
    try {
      const response = await coreShopService.getMadeCores();
      setMadeCores(response.data);
    } catch (error) {
      console.error('Error fetching made cores:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCores = madeCores.filter(core => {
    const coreDate = new Date(core.productionDate).toISOString().split('T')[0];
    return (
      (filters.partId === '' || core.partId.toLowerCase().includes(filters.partId.toLowerCase())) &&
      (filters.coreName === '' || core.coreName.toLowerCase().includes(filters.coreName.toLowerCase())) &&
      (filters.productionDate === '' || coreDate === filters.productionDate)
    );
  });

  if (loading) return <div className="loading">Loading made cores...</div>;

  return (
    <div className="made-cores-list">
      <div className="filters filters-responsive">
        <input
          type="text"
          placeholder="Filter by Part ID"
          value={filters.partId}
          onChange={(e) => setFilters({...filters, partId: e.target.value})}
        />
        <input
          type="text"
          placeholder="Filter by Core Name"
          value={filters.coreName}
          onChange={(e) => setFilters({...filters, coreName: e.target.value})}
        />
        <input
          type="date"
          placeholder="Filter by Production Date"
          value={filters.productionDate}
          onChange={(e) => setFilters({...filters, productionDate: e.target.value})}
        />
      </div>

      <div className="cores-table table-responsive">
        <table>
          <thead>
            <tr>
              <th>Part ID</th>
              <th>Part Name</th>
              <th>Core Name</th>
              <th>Production Date</th>
              <th>Required</th>
              <th>Available</th>
              <th>Remaining</th>
            </tr>
          </thead>
          <tbody>
            {filteredCores.map((core, index) => (
              <tr key={index} className={core.shortage < 0 ? 'shortage' : ''}>
                <td>{core.partId}</td>
                <td>{core.partName}</td>
                <td>{core.coreName}</td>
                <td>{new Date(core.productionDate).toLocaleDateString()}</td>
                <td>{core.requiredQty}</td>
                <td>{core.availableQty}</td>
                <td className={core.shortage < 0 ? 'shortage-value' : 'surplus-value'}>
                  {core.shortage}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MadeCoresList;