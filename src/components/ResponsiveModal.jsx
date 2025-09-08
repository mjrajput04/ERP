import { useEffect } from 'react';
import './ResponsiveModal.css';

const ResponsiveModal = ({ 
  isOpen, 
  onClose, 
  title, 
  children, 
  size = 'medium',
  className = '',
  showCloseButton = true,
  closeOnOverlayClick = true,
  closeOnEscape = true,
  ...props 
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!closeOnEscape) return;

    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose, closeOnEscape]);

  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    if (closeOnOverlayClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="responsive-modal-overlay" 
      onClick={handleOverlayClick}
      {...props}
    >
      <div className={`responsive-modal responsive-modal-${size} ${className}`}>
        {(title || showCloseButton) && (
          <div className="responsive-modal-header">
            {title && <h3 className="responsive-modal-title">{title}</h3>}
            {showCloseButton && (
              <button 
                className="responsive-modal-close"
                onClick={onClose}
                aria-label="Close modal"
              >
                ×
              </button>
            )}
          </div>
        )}
        <div className="responsive-modal-content">
          {children}
        </div>
      </div>
    </div>
  );
};

const ModalHeader = ({ children, className = '', ...props }) => {
  return (
    <div className={`responsive-modal-header ${className}`} {...props}>
      {children}
    </div>
  );
};

const ModalBody = ({ children, className = '', ...props }) => {
  return (
    <div className={`responsive-modal-body ${className}`} {...props}>
      {children}
    </div>
  );
};

const ModalFooter = ({ children, className = '', ...props }) => {
  return (
    <div className={`responsive-modal-footer ${className}`} {...props}>
      {children}
    </div>
  );
};

ResponsiveModal.Header = ModalHeader;
ResponsiveModal.Body = ModalBody;
ResponsiveModal.Footer = ModalFooter;

export default ResponsiveModal;