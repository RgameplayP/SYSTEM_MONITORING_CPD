import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default {
  title: 'Components/Navbar',
  component: Navbar,
};

export const Default = () => (
  <MemoryRouter>
    <Navbar />
  </MemoryRouter>
);
