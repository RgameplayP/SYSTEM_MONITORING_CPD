// frontend/src/components/UserTable.jsx
export default function UserTable({ users, onEdit, onDelete }) {
  return (
    <table className="min-w-full bg-white border rounded-lg shadow-md">
      <thead>
        <tr className="bg-gray-200 text-gray-700 text-left">
          <th className="p-3">ID</th>
          <th className="p-3">Nombre</th>
          <th className="p-3">Email</th>
          <th className="p-3">Activo</th>
          <th className="p-3 text-center">Acciones</th>
        </tr>
      </thead>
      <tbody>
        {users.map((u) => (
          <tr key={u.id} className="border-t">
            <td className="p-3">{u.id.slice(0, 8)}...</td>
            <td className="p-3">{u.full_name || "-"}</td>
            <td className="p-3">{u.email}</td>
            <td className="p-3">{u.is_active ? "✅" : "❌"}</td>
            <td className="p-3 text-center space-x-2">
              <button
                onClick={() => onEdit(u)}
                className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
              >
                Editar
              </button>
              <button
                onClick={() => onDelete(u.id)}
                className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
              >
                Eliminar
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
