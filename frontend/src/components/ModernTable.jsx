import React from "react";
import "./ModernTable.css";
import EditButton from "./EditButton";
import DeleteButton from "./DeleteButton";

export default function ModernTable({ 
  title, 
  headers, 
  data, 
  emptyMessage = "No hay datos disponibles.",
  theme = "dark",
  onEdit,
  onDelete 
}) {
  // Función para obtener el valor de una celda
  const getCellValue = (row, header) => {
    const key = header.toLowerCase().replace(/\s+/g, '_');
    
    // Si existe la propiedad directa
    if (row[key] !== undefined) {
      return row[key];
    }
    
    // Si no existe, buscar en el objeto original
    if (row._original && row._original[key] !== undefined) {
      return row._original[key];
    }
    
    // Si no hay valor, mostrar guión
    return '-';
  };

  return (
    <div className={`modern-card ${theme}`}>
      <div className="modern-card__title">{title}</div>
      <div className="modern-card__content">
        {data.length === 0 ? (
          <div className="modern-card__empty">{emptyMessage}</div>
        ) : (
          <>
            {/* Encabezados */}
            <div className="modern-card__header">
              {headers.map((header, index) => (
                <div key={index} className="modern-card__header-item">
                  {header}
                </div>
              ))}
              {(onEdit || onDelete) && <div className="modern-card__header-item modern-card__header-actions">Acciones</div>}
            </div>

            {/* Filas de datos */}
            <div className="modern-card__rows">
              {data.map((row, rowIndex) => (
                <div key={rowIndex} className="modern-card__row">
                  {headers.map((header, colIndex) => (
                    <div key={colIndex} className="modern-card__cell">
                      <span className="modern-card__cell-label">{header}:</span>
                      <span className="modern-card__cell-value">{getCellValue(row, header)}</span>
                    </div>
                  ))}
                  
                  {/* Acciones con botones modernos */}
                  {(onEdit || onDelete) && (
                    <div className="modern-card__cell modern-card__actions">
                      <span className="modern-card__cell-label">Acciones:</span>
                      <div className="modern-card__buttons-container">
                        {onEdit && (
                          <EditButton 
                            onClick={() => onEdit(row)}
                            size="small"
                          />
                        )}
                        {onDelete && (
                          <DeleteButton 
                            onClick={() => onDelete(row)}
                            size="small"
                          />
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}