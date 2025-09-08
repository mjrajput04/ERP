import { useState, useEffect } from 'react';
import './ResponsiveForm.css';

const ResponsiveForm = ({ 
  children, 
  onSubmit, 
  className = '',
  columns = 2,
  mobileColumns = 1,
  gap = '1rem',
  ...props 
}) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const formStyle = {
    '--form-columns': isMobile ? mobileColumns : columns,
    '--form-gap': gap
  };

  return (
    <form 
      className={`responsive-form ${className}`}
      onSubmit={onSubmit}
      style={formStyle}
      {...props}
    >
      {children}
    </form>
  );
};

const FormGroup = ({ 
  label, 
  children, 
  required = false, 
  error = '', 
  className = '',
  fullWidth = false,
  ...props 
}) => {
  return (
    <div className={`form-group ${fullWidth ? 'full-width' : ''} ${className}`} {...props}>
      {label && (
        <label className="form-label">
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      <div className="form-control-wrapper">
        {children}
      </div>
      {error && <div className="form-error">{error}</div>}
    </div>
  );
};

const FormRow = ({ children, className = '', ...props }) => {
  return (
    <div className={`form-row ${className}`} {...props}>
      {children}
    </div>
  );
};

const FormActions = ({ children, className = '', align = 'right', ...props }) => {
  return (
    <div className={`form-actions align-${align} ${className}`} {...props}>
      {children}
    </div>
  );
};

const FormSection = ({ title, children, className = '', collapsible = false, ...props }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className={`form-section ${className}`} {...props}>
      {title && (
        <div 
          className={`form-section-header ${collapsible ? 'collapsible' : ''}`}
          onClick={collapsible ? () => setIsCollapsed(!isCollapsed) : undefined}
        >
          <h3 className="form-section-title">{title}</h3>
          {collapsible && (
            <span className={`collapse-icon ${isCollapsed ? 'collapsed' : ''}`}>
              ▼
            </span>
          )}
        </div>
      )}
      {(!collapsible || !isCollapsed) && (
        <div className="form-section-content">
          {children}
        </div>
      )}
    </div>
  );
};

ResponsiveForm.Group = FormGroup;
ResponsiveForm.Row = FormRow;
ResponsiveForm.Actions = FormActions;
ResponsiveForm.Section = FormSection;

export default ResponsiveForm;