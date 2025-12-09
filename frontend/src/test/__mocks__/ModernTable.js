// src/test/__mocks__/ModernTable.js
import React from 'react'

const ModernTable = ({ title, headers, data, theme, onEdit, onDelete, deleteText, emptyMessage }) => (
  <div data-testid="modern-table">
    <h3>{title}</h3>
    {data.length === 0 ? (
      <p>{emptyMessage}</p>
    ) : (
      <table>
        <thead>
          <tr>
            {headers.map((header, idx) => (
              <th key={idx}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, idx) => (
            <tr key={idx}>
              <td>{row.email}</td>
              <td>{row.nombre}</td>
              <td>{row.activo}</td>
              <td>{row.verificado}</td>
              <td>
                <button onClick={() => onEdit(row)}>Editar</button>
                <button onClick={() => onDelete(row._raw)}>{deleteText}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </div>
)

export default ModernTable