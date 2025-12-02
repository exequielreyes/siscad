import { useState } from "react";


const ModalDetalleProfesor = ({ isOpen, onClose, profesor }) => {
    const [imagenAmpliada, setImagenAmpliada] = useState(false);

  if (!isOpen || !profesor) return null;


  return (
    <>

    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/30 dark:bg-black/30 backdrop-blur-sm"
    onClick={onClose}
    >
      <div className="bg-white dark:bg-[#1f2937] rounded-2xl p-6 w-full max-w-md shadow-xl relative animate-fadeIn">

<div
        
        onClick={(e) => e.stopPropagation()}
      >

        {/* Botón cerrar */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-red-500 text-2xl font-bold cursor-pointer"
        >
          &times;
        </button>

        {/* Imagen del profesor */}
        <div className="flex flex-col items-center mb-4">
          <img
            src={`http://localhost:3001/uploads/${profesor.foto}`}
            alt={profesor.nombre}
            className="w-40 h-40 object-cover rounded-full border-4 border-[#1f8f4d] shadow-lg cursor-pointer"
            onClick={() => setImagenAmpliada(true)}
          />

          <h2 className="text-2xl font-bold mt-3 text-center dark:text-white">
            {profesor.nombre}
          </h2>
          <span className="text-sm text-gray-500 dark:text-gray-300">
            Turno: {profesor.turno || "No definido"}
          </span>
        </div>

        {/* Información detallada */}
        <div className="space-y-2 text-sm text-gray-700 dark:text-gray-200">
          <p>
            <span className="font-semibold">Correo:</span>{" "}
            {profesor.correo || "No disponible"}
          </p>
          <p>
            <span className="font-semibold">DNI:</span> {profesor.dni}
          </p>
          <p>
            <span className="font-semibold">Teléfono:</span>{" "}
            {profesor.telefono || "No disponible"}
          </p>

          {/* Cursos */}
          <div>
            <span className="font-semibold block mb-1">Cursos asignados:</span>
            {profesor.curso && profesor.curso.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {profesor.curso.map((c) => (
                  <span
                    key={c.idCurso}
                    className="bg-[#1f8f4d] text-white px-3 py-1 rounded-full text-xs"
                  >
                    {c.nombre}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-gray-500">Sin cursos asignados</span>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
    {/* Modal imagen ampliada */}
      {imagenAmpliada && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center"
          onClick={() => setImagenAmpliada(false)}
        >
          <img
            src={`http://localhost:3001/uploads/${profesor.foto}`}
            alt="Foto ampliada"
            className="max-w-full max-h-[90vh] rounded-lg shadow-2xl border-4 border-white"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
       </>
  );
};

export default ModalDetalleProfesor;
