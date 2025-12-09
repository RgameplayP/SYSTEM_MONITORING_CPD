// src/test/__mocks__/RegisterButton.js
import React from 'react'

const RegisterButton = ({ onClick, children, type = 'button', className, size }) => (
  <button 
    onClick={onClick} 
    type={type} 
    data-testid="register-button"
    className={className}
  >
    {children || 'Registrar'}
  </button>
)

export default RegisterButton