// ModernTable.stories.jsx
import React from "react";
import ModernTable from "../components/ModernTable";

export default {
  title: "Components/ModernTable",
  component: ModernTable,
};

const sampleUsers = [
  { id: 1, name: "Juan Pérez", email: "juan@example.com", role: "Usuario", status: "Activo" },
  { id: 2, name: "María García", email: "maria@example.com", role: "Administrador", status: "Activo" },
  { id: 3, name: "Pedro López", email: "pedro@example.com", role: "Usuario", status: "Inactivo" },
  { id: 4, name: "Ana Rodríguez", email: "ana@example.com", role: "Editor", status: "Activo" },
  { id: 5, name: "Carlos Sánchez", email: "carlos@example.com", role: "Usuario", status: "Pendiente" },
];

const samplePLCs = [
  { id: 101, name: "PLC-001", location: "Sala de Máquinas", status: "Conectado", lastUpdate: "2024-12-05 10:30" },
  { id: 102, name: "PLC-002", location: "Planta Baja", status: "Desconectado", lastUpdate: "2024-12-04 15:45" },
  { id: 103, name: "PLC-003", location: "Segundo Piso", status: "Conectado", lastUpdate: "2024-12-05 09:15" },
];

const sampleSensors = [
  { id: 201, name: "Sensor Temperatura", type: "Temperatura", value: "25°C", status: "Normal" },
  { id: 202, name: "Sensor Humedad", type: "Humedad", value: "65%", status: "Normal" },
  { id: 203, name: "Sensor Presión", type: "Presión", value: "1013 hPa", status: "Alerta" },
];

const sampleMotors = [
  { id: 301, name: "Motor Principal", power: "5.5 kW", rpm: "1450", status: "Operativo" },
  { id: 302, name: "Motor Auxiliar", power: "2.2 kW", rpm: "2850", status: "Mantenimiento" },
  { id: 303, name: "Motor Ventilación", power: "1.5 kW", rpm: "1750", status: "Operativo" },
];

/* ----------------------------------------------------
   Default
---------------------------------------------------- */
export const Default = () => (
  <div className="bg-gray-100 dark:bg-gray-900 min-h-screen p-8">
    <ModernTable 
      title="Usuarios Registrados"
      headers={["ID", "Nombre", "Email", "Rol", "Estado"]}
      data={sampleUsers}
      theme="light"
    />
  </div>
);

/* ----------------------------------------------------
   DarkMode (Modo Oscuro)
---------------------------------------------------- */
export const DarkMode = () => (
  <div className="dark bg-gray-900 min-h-screen p-8">
    <ModernTable 
      title="Usuarios Registrados"
      headers={["ID", "Nombre", "Email", "Rol", "Estado"]}
      data={sampleUsers}
      theme="dark"
    />
  </div>
);

/* ----------------------------------------------------
   WithActions (Modo Editable + Eliminar)
---------------------------------------------------- */
export const WithActions = () => (
  <div className="bg-gray-100 dark:bg-gray-900 min-h-screen p-8">
    <ModernTable
      title="Gestión de Usuarios"
      headers={["ID", "Nombre", "Email", "Rol", "Estado", "Acciones"]}
      data={sampleUsers}
      theme="light"
      onEdit={(row) => alert(`Editar usuario: ${row.name} (ID: ${row.id})`)}
      onDelete={(row) => alert(`Eliminar usuario: ${row.name} (ID: ${row.id})`)}
    />
  </div>
);

/* ----------------------------------------------------
   PLCs Table
---------------------------------------------------- */
export const PLCsTable = () => (
  <div className="bg-gray-100 dark:bg-gray-900 min-h-screen p-8">
    <ModernTable
      title="Control de PLCs"
      headers={["ID", "Nombre", "Ubicación", "Estado", "Última Actualización"]}
      data={samplePLCs}
      theme="light"
      onEdit={(row) => alert(`Configurar PLC: ${row.name}`)}
      onDelete={(row) => alert(`Remover PLC: ${row.name}`)}
    />
  </div>
);

/* ----------------------------------------------------
   Sensors Table
---------------------------------------------------- */
export const SensorsTable = () => (
  <div className="bg-gray-100 dark:bg-gray-900 min-h-screen p-8">
    <ModernTable
      title="Monitoreo de Sensores"
      headers={["ID", "Nombre", "Tipo", "Valor", "Estado"]}
      data={sampleSensors}
      theme="light"
      onEdit={(row) => alert(`Calibrar sensor: ${row.name}`)}
      onDelete={(row) => alert(`Retirar sensor: ${row.name}`)}
    />
  </div>
);

/* ----------------------------------------------------
   Motors Table
---------------------------------------------------- */
export const MotorsTable = () => (
  <div className="bg-gray-100 dark:bg-gray-900 min-h-screen p-8">
    <ModernTable
      title="Control de Motores"
      headers={["ID", "Nombre", "Potencia", "RPM", "Estado"]}
      data={sampleMotors}
      theme="light"
      onEdit={(row) => alert(`Programar mantenimiento para: ${row.name}`)}
      onDelete={(row) => alert(`Dar de baja motor: ${row.name}`)}
    />
  </div>
);

/* ----------------------------------------------------
   Empty Table
---------------------------------------------------- */
export const EmptyTable = () => (
  <div className="bg-gray-100 dark:bg-gray-900 min-h-screen p-8">
    <ModernTable
      title="No hay datos disponibles"
      headers={["ID", "Nombre", "Email", "Rol", "Estado"]}
      data={[]}
      theme="light"
      emptyMessage="No se encontraron registros. Intente agregar nuevos datos."
    />
  </div>
);

/* ----------------------------------------------------
   Loading State
---------------------------------------------------- */
export const LoadingState = () => (
  <div className="bg-gray-100 dark:bg-gray-900 min-h-screen p-8">
    <ModernTable
      title="Cargando datos..."
      headers={["ID", "Nombre", "Email", "Rol", "Estado"]}
      data={[]}
      theme="light"
      loading={true}
    />
  </div>
);

/* ----------------------------------------------------
   Mobile View
---------------------------------------------------- */
export const MobileView = () => (
  <div className="bg-gray-100 dark:bg-gray-900 min-h-screen p-4">
    <div className="max-w-md mx-auto">
      <ModernTable
        title="Usuarios (Mobile)"
        headers={["ID", "Nombre", "Email"]}
        data={sampleUsers.slice(0, 3)}
        theme="light"
        compact={true}
      />
    </div>
  </div>
);

/* ----------------------------------------------------
   With Pagination
---------------------------------------------------- */
export const WithPagination = () => (
  <div className="bg-gray-100 dark:bg-gray-900 min-h-screen p-8">
    <ModernTable
      title="Usuarios con Paginación"
      headers={["ID", "Nombre", "Email", "Rol", "Estado"]}
      data={[
        ...sampleUsers,
        { id: 6, name: "Laura Martínez", email: "laura@example.com", role: "Usuario", status: "Activo" },
        { id: 7, name: "Roberto Fernández", email: "roberto@example.com", role: "Administrador", status: "Activo" },
        { id: 8, name: "Sofía Castro", email: "sofia@example.com", role: "Editor", status: "Inactivo" },
        { id: 9, name: "Miguel Torres", email: "miguel@example.com", role: "Usuario", status: "Activo" },
        { id: 10, name: "Elena Ruiz", email: "elena@example.com", role: "Usuario", status: "Pendiente" },
      ]}
      theme="light"
      itemsPerPage={5}
      onPageChange={(page) => console.log(`Cambio a página: ${page}`)}
    />
  </div>
);

/* ----------------------------------------------------
   All Tables Dashboard
---------------------------------------------------- */
export const AllTablesDashboard = () => (
  <div className="bg-gray-100 dark:bg-gray-900 min-h-screen p-6">
    <div className="max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">
        Panel de Control - Sistema de Monitoreo
      </h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <ModernTable
            title="👥 Usuarios del Sistema"
            headers={["ID", "Nombre", "Email", "Estado"]}
            data={sampleUsers}
            theme="light"
            onEdit={(row) => alert(`Editar: ${row.name}`)}
          />
        </div>
        
        <div>
          <ModernTable
            title="🔌 PLCs Conectados"
            headers={["ID", "Nombre", "Ubicación", "Estado"]}
            data={samplePLCs}
            theme="light"
            onEdit={(row) => alert(`Configurar: ${row.name}`)}
          />
        </div>
        
        <div>
          <ModernTable
            title="🌡️ Sensores Activos"
            headers={["ID", "Nombre", "Tipo", "Valor"]}
            data={sampleSensors}
            theme="light"
          />
        </div>
        
        <div>
          <ModernTable
            title="⚙️ Motores en Operación"
            headers={["ID", "Nombre", "Potencia", "Estado"]}
            data={sampleMotors}
            theme="light"
          />
        </div>
      </div>
      
      <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <p className="text-blue-700 dark:text-blue-300 text-sm">
          Este dashboard muestra cómo la ModernTable se integra en diferentes contextos del sistema de monitoreo.
        </p>
      </div>
    </div>
  </div>
);