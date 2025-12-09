// src/components/PlainAdminWrapper.jsx
import React from 'react';
import './PlainAdminWrapper.css';

const PlainAdminWrapper = ({ children }) => {
  return (
    <div className="plain-admin-wrapper">
      {children}
    </div>
  );
};

export default PlainAdminWrapper;