// Responsive utility functions and hooks
import { useState, useEffect } from 'react';

// Breakpoint constants
export const BREAKPOINTS = {
  xs: 320,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200,
  xxl: 1400
};

// Custom hook for responsive behavior
export const useResponsive = (breakpoint = 'md') => {
  const [isMobile, setIsMobile] = useState(false);
  const [screenSize, setScreenSize] = useState('lg');

  useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth;
      const breakpointValue = BREAKPOINTS[breakpoint] || BREAKPOINTS.md;
      
      setIsMobile(width <= breakpointValue);
      
      // Determine screen size category
      if (width <= BREAKPOINTS.xs) {
        setScreenSize('xs');
      } else if (width <= BREAKPOINTS.sm) {
        setScreenSize('sm');
      } else if (width <= BREAKPOINTS.md) {
        setScreenSize('md');
      } else if (width <= BREAKPOINTS.lg) {
        setScreenSize('lg');
      } else if (width <= BREAKPOINTS.xl) {
        setScreenSize('xl');
      } else {
        setScreenSize('xxl');
      }
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, [breakpoint]);

  return { isMobile, screenSize };
};

// Hook for window dimensions
export const useWindowSize = () => {
  const [windowSize, setWindowSize] = useState({
    width: undefined,
    height: undefined,
  });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return windowSize;
};

// Hook for media queries
export const useMediaQuery = (query) => {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    
    const listener = () => setMatches(media.matches);
    media.addEventListener('change', listener);
    
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);

  return matches;
};

// Utility functions
export const getResponsiveValue = (values, screenSize) => {
  const sizeOrder = ['xs', 'sm', 'md', 'lg', 'xl', 'xxl'];
  const currentIndex = sizeOrder.indexOf(screenSize);
  
  // Find the closest defined value for current screen size or smaller
  for (let i = currentIndex; i >= 0; i--) {
    const size = sizeOrder[i];
    if (values[size] !== undefined) {
      return values[size];
    }
  }
  
  // If no value found for current or smaller sizes, use the smallest defined value
  for (const size of sizeOrder) {
    if (values[size] !== undefined) {
      return values[size];
    }
  }
  
  return null;
};

// Generate responsive classes
export const getResponsiveClasses = (baseClass, modifiers = {}) => {
  const classes = [baseClass];
  
  Object.entries(modifiers).forEach(([breakpoint, modifier]) => {
    if (modifier) {
      classes.push(`${baseClass}-${breakpoint}-${modifier}`);
    }
  });
  
  return classes.join(' ');
};

// Check if device is touch-enabled
export const isTouchDevice = () => {
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
};

// Get optimal column count based on screen size
export const getOptimalColumns = (screenSize, options = {}) => {
  const defaults = {
    xs: 1,
    sm: 1,
    md: 2,
    lg: 3,
    xl: 4,
    xxl: 4
  };
  
  const columns = { ...defaults, ...options };
  return columns[screenSize] || columns.lg;
};

// Lock/unlock body scroll (useful for modals)
export const lockBodyScroll = () => {
  document.body.style.overflow = 'hidden';
  document.body.style.paddingRight = `${window.innerWidth - document.documentElement.clientWidth}px`;
};

export const unlockBodyScroll = () => {
  document.body.style.overflow = '';
  document.body.style.paddingRight = '';
};

export default {
  BREAKPOINTS,
  useResponsive,
  useWindowSize,
  useMediaQuery,
  getResponsiveValue,
  getResponsiveClasses,
  isTouchDevice,
  getOptimalColumns,
  lockBodyScroll,
  unlockBodyScroll
};