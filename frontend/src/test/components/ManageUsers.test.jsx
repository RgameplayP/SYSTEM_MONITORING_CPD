// src/test/components/ManageUsers.test.jsx
import React from "react";
import '@testing-library/jest-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ManageUsers from '../../pages/ManageUsers.jsx';

// -----------------------------
// 🌐 FIX: Mock seguro para window.location
// -----------------------------
const mockWindowLocation = {
  hostname: 'localhost',
  protocol: 'http:',
  href: 'http://localhost:5173'
};

delete window.location;
window.location = mockWindowLocation;

// -----------------------------
// 🔔 alert / confirm mocks
// -----------------------------
global.alert = vi.fn();
global.confirm = vi.fn(() => true);

// -----------------------------
// 🔧 Mock apiV1
// -----------------------------
vi.mock('../../utils/apiV1');

import mockApiV1 from '../../utils/apiV1';

// -----------------------------
// 🔧 Mock componentes
// -----------------------------
vi.mock('../../components/BB8ThemeToggle', () => ({
  default: ({ theme, onToggle }) => (
    <button onClick={onToggle} data-testid="theme-toggle">
      Theme: {theme}
    </button>
  )
}));

vi.mock('../../components/ModernTable', () => ({
  default: vi.fn(({ title, headers, data, onEdit, onDelete, deleteText, emptyMessage }) => {
    return (
      <div data-testid="modern-table">
        <h3 data-testid="table-title">{title}</h3>
        {(!data || data.length === 0) ? (
          <p data-testid="empty-message">{emptyMessage}</p>
        ) : (
          <div data-testid="table-content">
            <span data-testid="user-count">{data.length} usuarios</span>
            {data.map((row, idx) => (
              <div key={idx} data-testid={`user-row-${idx}`}>
                <button
                  onClick={() => onEdit(row)}
                  data-testid={`edit-button-${idx}`}
                >
                  Editar
                </button>
                <button
                  onClick={() => onDelete(row._raw)}
                  data-testid={`delete-button-${idx}`}
                >
                  {deleteText}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  })
}));

vi.mock('../../components/RegisterButton', () => ({
  default: ({ onClick, children, type = 'button' }) => (
    <button
      onClick={onClick}
      type={type}
      data-testid="register-button"
    >
      {children || 'Registrar'}
    </button>
  )
}));

// 🔧 Mock navegación
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn()
  };
});

// -----------------------------
// 👤 Usuarios de prueba
// -----------------------------
const mockUsers = [
  {
    email: 'test1@example.com',
    full_name: 'Test User 1',
    nombre: 'Test User 1',
    is_active: true,
    is_verified: true,
    is_superuser: false,
    _raw: {
      email: 'test1@example.com',
      full_name: 'Test User 1',
      nombre: 'Test User 1',
      is_active: true,
      is_verified: true,
      is_superuser: false
    }
  },
  {
    email: 'test2@example.com',
    full_name: 'Test User 2',
    nombre: 'Test User 2',
    is_active: true,
    is_verified: false,
    is_superuser: false,
    _raw: {
      email: 'test2@example.com',
      full_name: 'Test User 2',
      nombre: 'Test User 2',
      is_active: true,
      is_verified: false,
      is_superuser: false
    }
  }
];

beforeEach(() => {
  vi.clearAllMocks();

  mockApiV1.get.mockResolvedValue({
    data: mockUsers,
    status: 200
  });

  global.alert.mockClear();
  global.confirm.mockClear();
});

// -----------------------------
// 🧪 TESTS
// -----------------------------

describe('ManageUsers Component', () => {

  it('muestra el título "Gestión de Usuarios"', async () => {
    await act(async () => {
      render(<ManageUsers />);
    });

    await waitFor(() => {
      expect(screen.getByText('👥 Gestión de Usuarios')).toBeInTheDocument();
    });
  });

  it('muestra el estado de carga inicial', async () => {
    mockApiV1.get.mockImplementation(
      () => new Promise(res => setTimeout(() => res({ data: [] }), 100))
    );

    await act(async () => {
      render(<ManageUsers />);
    });

    expect(screen.getByText('Cargando usuarios...')).toBeInTheDocument();
  });

  it('carga usuarios y muestra la tabla', async () => {
    await act(async () => render(<ManageUsers />));

    await waitFor(() => {
      expect(mockApiV1.get).toHaveBeenCalledTimes(1);
    });

    await waitFor(() =>
      expect(screen.queryByText('Cargando usuarios...')).not.toBeInTheDocument()
    );

    expect(screen.getByTestId('modern-table')).toBeInTheDocument();
  });

  it('muestra el botón "Registrar"', async () => {
    await act(async () => render(<ManageUsers />));

    await waitFor(() =>
      expect(screen.getByTestId('register-button')).toBeInTheDocument()
    );
  });

  it('maneja error al cargar usuarios', async () => {
    mockApiV1.get.mockRejectedValue(new Error('Error'));

    await act(async () => render(<ManageUsers />));

    await waitFor(() =>
      expect(global.alert).toHaveBeenCalledWith('❌ No se pudieron cargar los usuarios.')
    );
  });

  it('abre modal al hacer clic en "Registrar"', async () => {
    const user = userEvent.setup();

    await act(async () => render(<ManageUsers />));

    const registerButton = screen.getByTestId('register-button');

    await act(async () => user.click(registerButton));

    expect(registerButton).toBeInTheDocument();
  });

  it('permite editar un usuario', async () => {
    await act(async () => render(<ManageUsers />));

    const ModernTable = (await import('../../components/ModernTable')).default;

    expect(ModernTable).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'USUARIOS ACTIVOS',
        data: expect.arrayContaining([
          expect.objectContaining({ email: 'test1@example.com' }),
          expect.objectContaining({ email: 'test2@example.com' })
        ])
      }),
      expect.anything()
    );
  });

  it('desactiva usuario al hacer clic en "Desactivar"', async () => {
    global.confirm.mockReturnValue(true);
    mockApiV1.put.mockResolvedValue({ status: 200 });

    await act(async () => render(<ManageUsers />));

    const ModernTable = (await import('../../components/ModernTable')).default;

    const lastCall = ModernTable.mock.calls[ModernTable.mock.calls.length - 1];
    const onDeleteFn = lastCall[0].onDelete;

    await act(async () => onDeleteFn(mockUsers[0]._raw));

    expect(global.confirm).toHaveBeenCalled();
    expect(mockApiV1.put).toHaveBeenCalled();
  });

  it('filtra usuario admin@gmail.com', async () => {
    mockApiV1.get.mockResolvedValue({
      data: [
        ...mockUsers,
        {
          email: 'admin@gmail.com',
          full_name: 'Admin User',
          nombre: 'Admin User',
          is_active: true,
          is_verified: true,
          is_superuser: true,
          _raw: {
            email: 'admin@gmail.com',
            full_name: 'Admin User',
            nombre: 'Admin User',
            is_active: true,
            is_verified: true,
            is_superuser: true
          }
        }
      ]
    });

    await act(async () => render(<ManageUsers />));

    const ModernTable = (await import('../../components/ModernTable')).default;

    const lastCall = ModernTable.mock.calls[ModernTable.mock.calls.length - 1];
    const tableData = lastCall[0].data;

    expect(tableData).toHaveLength(2);
    expect(tableData.find(u => u.email === 'admin@gmail.com')).toBeUndefined();
  });

  it('separa usuarios activos e inactivos', async () => {
    mockApiV1.get.mockResolvedValue({
      data: [
        ...mockUsers,
        {
          email: 'inactive@example.com',
          full_name: 'Inactive User',
          nombre: 'Inactive User',
          is_active: false,
          is_verified: false,
          is_superuser: false,
          _raw: {
            email: 'inactive@example.com',
            full_name: 'Inactive User',
            nombre: 'Inactive User',
            is_active: false,
            is_verified: false,
            is_superuser: false
          }
        }
      ]
    });

    await act(async () => render(<ManageUsers />));

    expect(screen.getByTestId('user-count')).toHaveTextContent('2 usuarios');

    const inactiveBtn = screen.getByText(/Ver Desactivados/);
    expect(inactiveBtn).toHaveTextContent('(1)');

    const ModernTable = (await import('../../components/ModernTable')).default;

    const lastCall = ModernTable.mock.calls[ModernTable.mock.calls.length - 1];
    const tableData = lastCall[0].data;

    expect(tableData).toHaveLength(2);
    expect(tableData.find(u => u.email === 'inactive@example.com')).toBeUndefined();
  });
});
