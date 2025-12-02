

import React, { useContext, useEffect, useState } from "react";
import { ThemeContext } from "../context/ThemeContext";

const ModalProfesor = ({
  isOpen,
  onClose,
  nombre,
  dni,
  correo,
  telefono,
  curso,
  turno,
  // foto,
  setNombre,
  setDni,
  setCorreo,
  setTelefono,
  setCurso,
  setTurno,
  setFoto,
  handleGuardar,
  handleActualizar,
  editar,
  limpiarCampos,
  cursosDisponibles,
}) => {
  if (!isOpen) return null;

  // Validar que cursosDisponibles sea un array y tenga elementos
  const cursosArray = Array.isArray(cursosDisponibles) ? cursosDisponibles : [];

  // Crear estado local para manejar los cursos seleccionados
  const [cursosSeleccionados, setCursosSeleccionados] = useState(curso || []);
  const { theme } = useContext(ThemeContext);

  // Actualiza el estado de cursos seleccionados cuando se elige un curso
  const handleCursosChange = (e) => {
    const selected = Array.from(
      e.target.selectedOptions,
      (option) => option.value
    );
    setCursosSeleccionados(selected);
    setCurso(selected); // Actualiza el estado global de cursos
  };

  // Cuando el modal se abra, si estamos editando, establecemos los cursos seleccionados
  useEffect(() => {
    if (editar) {
      setCursosSeleccionados(curso || []); // Si estamos editando, mostramos los cursos del profesor
    }
  }, [editar, curso]);

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50">
      <div
        className={` rounded-xl w-full max-w-xl shadow-lg relative  ${
          theme === "dark" ? "bg-black border border-gray-700" : "bg-white"
        } `}
      >
        <div className="bg-[#1f3a4b] text-white px-6 py-4 rounded-t-xl flex justify-between items-center">
          <h2 className="text-lg font-bold">
            {editar ? "Editar profesor" : "Nuevo profesor"}
          </h2>
          <button
            onClick={onClose}
            className="text-white text-lg font-bold cursor-pointer"
          >
            ×
          </button>
        </div>

        <form
          className="grid grid-cols-2 gap-4 p-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (editar) {
              handleActualizar(e);
            } else {
              handleGuardar(e);
            }
          }}
        >
          <div className="col-span-2">
            <label className="block text-sm font-semibold ">
              Nombres <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className="w-full border-b border-gray-400 focus:outline-none py-1"
              placeholder="Ingresar nombres"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold ">
              N° Documento <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className="w-full border-b border-gray-400 focus:outline-none py-1"
              placeholder="Ingresar DNI"
              value={dni}
              onChange={(e) => setDni(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold ">Teléfono</label>
            <input
              type="text"
              className="w-full border-b border-gray-400 focus:outline-none py-1"
              placeholder="Ingresar teléfono"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
            />
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-semibold ">Correo</label>
            <input
              type="email"
              className="w-full border-b border-gray-400 focus:outline-none py-1"
              placeholder="Ingresar correo"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
            />
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-semibold ">
              Cursos <span className="text-red-500">*</span>
            </label>
            <select
              multiple
              value={cursosSeleccionados} // Mantenemos los cursos seleccionados
              onChange={handleCursosChange}
              className="w-full border p-2 rounded h-40"
            >
              {cursosArray.length > 0 ? (
                cursosArray.map((curso) => (
                  <option key={curso.idCurso} value={curso.idCurso}>
                    {curso.nombre}
                  </option>
                ))
              ) : (
                <option disabled>No hay cursos disponibles</option>
              )}
            </select>

            <p className="text-xs text-gray-500 mt-1">
              Mantén presionada la tecla Ctrl para seleccionar varios cursos.
            </p>
          </div>

          <div className="mb-4">
            <label className="block mb-1 font-medium">Turno</label>
            <select
              value={turno}
              onChange={(e) => setTurno(e.target.value)}
              className={`-full border border-gray-300 px-3 py-2 rounded-md ${
                theme == "dark" ? "bg-black " : ""
              } `}
            >
              <option value="">Seleccionar turno</option>
              <option value="mañana">Mañana</option>
              <option value="tarde">Tarde</option>
            </select>
          </div>

          <div className="col-span-2">
            <label className="block text-sm font-semibold">
              Foto del Docente
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFoto(e.target.files[0])}
              className="cursor-pointer"
            />
          </div>

          <div className="col-span-2 flex justify-center gap-4 mt-4">
            <button
              type="button"
              className="bg-gray-400 text-white px-4 py-2 rounded-md hover:bg-gray-500 cursor-pointer"
              onClick={() => {
                limpiarCampos();
                onClose();
              }}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className="bg-[#14AE5C] text-white px-4 py-2 rounded-md hover:bg-green-700 cursor-pointer"
            >
              {editar ? "Actualizar" : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalProfesor;
