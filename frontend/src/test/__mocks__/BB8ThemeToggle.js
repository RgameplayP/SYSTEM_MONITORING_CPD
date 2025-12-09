// src/test/__mocks__/BB8ThemeToggle.js
import React from 'react'

const BB8ThemeToggle = ({ theme, onToggle }) => (
  <button onClick={onToggle} data-testid="theme-toggle">
    Theme: {theme}
  </button>
)

export default BB8ThemeToggle