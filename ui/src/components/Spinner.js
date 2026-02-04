// Spinner.js
import React from 'react';
import { DotLoader } from 'react-spinners';

const SpinnerComponent = ({ size = 50 }) => {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(255, 255, 255, 0.7)',
      zIndex: 9999,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    }}>
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)'
      }}>
        <DotLoader size={size} />
      </div>
    </div>
  );
};

export default SpinnerComponent;
