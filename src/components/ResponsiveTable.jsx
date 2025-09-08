import { useState, useEffect } from 'react';
import './ResponsiveTable.css';

const ResponsiveTable = ({ 
  columns, 
  data, 
  className = '', 
  onRowClick,
  loading = false,
  emptyMessage = 'No data available',
  mobileBreakpoint = 768
}) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth <= mobileBreakpoint);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, [mobileBreakpoint]);

  if (loading) {
    return <div className="responsive-table-loading">Loading...</div>;
  }

  if (!data || data.length === 0) {
    return <div className="responsive-table-empty">{emptyMessage}</div>;
  }

  if (isMobile) {
    return (
      <div className={`responsive-table-mobile ${className}`}>
        {data.map((row, index) => (
          <div 
            key={index} 
            className="mobile-card"
            onClick={() => onRowClick && onRowClick(row, index)}
          >
            {columns.map((column, colIndex) => (
              <div key={colIndex} className="mobile-field">
                <span className="mobile-label">{column.header}:</span>
                <span className="mobile-value">
                  {column.render ? column.render(row[column.key], row, index) : row[column.key]}
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`responsive-table-wrapper ${className}`}>
      <table className="responsive-table">
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={index} className={column.className || ''}>
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, index) => (
            <tr 
              key={index}
              onClick={() => onRowClick && onRowClick(row, index)}
              className={onRowClick ? 'clickable' : ''}
            >
              {columns.map((column, colIndex) => (
                <td key={colIndex} className={column.className || ''}>
                  {column.render ? column.render(row[column.key], row, index) : row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ResponsiveTable;