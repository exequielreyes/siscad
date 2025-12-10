import React, { useState, useEffect, useContext } from "react";
import Layout from "../components/Layout";
import { getPerfil, updatePerfil } from "../services/perfilService";
import { ThemeContext } from "../context/ThemeContext";
import {
  FaEdit,
  FaUser,
  FaEnvelope,
  FaBriefcase,
  FaCamera,
   FaTimesCircle,
} from "react-icons/fa";

const Perfil = () => {
  const [admin, setAdmin] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [imagenAmpliada, setImagenAmpliada] = useState(false);
  const [form, setForm] = useState({ nombre: "", correo: "", foto: null , eliminarFoto: false });
  const { theme } = useContext(ThemeContext);

  useEffect(() => {
    getPerfil().then((res) => {
      setAdmin(res.data);
      setForm({ nombre: res.data.nombre, correo: res.data.correo, foto: null, eliminarFoto: false, });
    });
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
       eliminarFoto: files ? false : prev.eliminarFoto,
    }));
  };

  const handleSubmit = async () => {
    const data = new FormData();
    data.append("nombre", form.nombre);
    data.append("correo", form.correo);
    if (form.foto) data.append("foto", form.foto);
     if (form.eliminarFoto) data.append("eliminarFoto", true);

    await updatePerfil(data);
    const updated = await getPerfil();
    setAdmin(updated.data);
    window.dispatchEvent(new Event("perfilActualizado"));
    setModalOpen(false);
  };


 const getVistaPrevia = () => {
    if (form.foto) return URL.createObjectURL(form.foto);
    if (admin?.foto && !form.eliminarFoto) return `http://localhost:3001/uploads/${admin.foto}`;
    return "/default-profile.png";
  };



  return (
    <Layout>
      <div
        className={`max-w-md mx-auto mt-12 shadow-lg rounded-xl overflow-hidden ${
          theme === "dark" ? "bg-black border border-gray-700" : "bg-white"
        }`}
      >
        {/* Encabezado */}
        <div className="bg-[#1f2937] text-white p-4 flex justify-between items-center">
          <h2 className="text-lg font-semibold">Perfil de Administrador</h2>
          <button
            onClick={() => setModalOpen(true)}
            className="hover:scale-105 transition-transform"
          >
            <FaEdit className="text-white text-xl cursor-pointer" />
          </button>
        </div>

        {/* Contenido */}
        <div
          className={` p-6 space-y-4 ${
            theme === "dark"
              ? "bg-[#202427] text-white  text-center"
              : "bg-white"
          }  `}
        >
          {/* Imagen con ícono de cámara */}
          <div className="relative mx-auto w-32 h-32">
            <img
              src={
                admin?.foto
                  ? `http://localhost:3001/uploads/${admin.foto}`
                  : "/default-profile.png"
              }
              alt="Foto de perfil"
              className="w-full h-full object-cover rounded-full border-4 border-[#1f8f4d] shadow-md cursor-pointer"
              onClick={() => setImagenAmpliada(true)}
            />
            <div className="absolute bottom-0 right-0 bg-white dark:bg-gray-700 rounded-full p-1 border">
              <FaCamera className="text-white text-sm" />
            </div>
          </div>

          {/* Nombre */}
          <div>
            <label className="block text-gray-500 text-sm font-medium mb-1 text-left">
              Nombre
            </label>
            <div
              className={`flex items-center gap-3 p-3 rounded-lg ${
                theme === "dark" ? "bg-gray-800" : "bg-gray-50"
              }`}
            >
              <FaUser
                className={`${
                  theme === "dark" ? "text-white" : "text-[#202427]"
                }`}
              />
              <span className="font-medium">{admin?.nombre}</span>
            </div>
          </div>

          {/* Correo */}
          <div>
            <label className="block text-gray-500 text-sm font-medium mb-1 text-left">
              Correo Electrónico
            </label>
            <div
              className={`flex items-center gap-3 p-3 rounded-lg ${
                theme === "dark" ? "bg-gray-800" : "bg-gray-50"
              }`}
            >
              <FaEnvelope
                className={`${
                  theme === "dark" ? "text-white" : "text-[#202427]"
                }`}
              />
              <span className="text-sm">{admin?.correo}</span>
            </div>
          </div>

          {/* Puesto */}
          <div>
            <label className="block text-gray-500 text-sm font-medium mb-1 text-left">
              Puesto
            </label>
            <div
              className={`flex items-center gap-3 p-3 rounded-lg ${
                theme === "dark" ? "bg-gray-800" : "bg-gray-50"
              }`}
            >
              <FaBriefcase
                className={`${
                  theme === "dark" ? "text-white" : "text-[#202427]"
                }`}
              />
              <span className="text-sm">
                Administrador del Sistema de Asistencia Docente
              </span>
            </div>
          </div>
        </div>

        {/* Modal para editar perfil */}
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/30 dark:bg-black/30 backdrop-blur-sm">
            <div
              className={`p-6 rounded-xl shadow-lg w-96 transition-all ${
                theme === "dark" ? "bg-[#2b2f31] text-white" : "bg-white"
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-semibold mb-4">Editar Perfil</h3>

              <div className="mb-3 relative w-fit mx-auto">
                <img
                  src={getVistaPrevia()}
                  alt="Vista previa"
                  className="w-20 h-20 object-cover rounded-full border shadow"
                />
                {(form.foto || (admin?.foto && !form.eliminarFoto)) && (
                  <FaTimesCircle
                    onClick={() => setForm((prev) => ({ ...prev, foto: null, eliminarFoto: true }))}
                    className="absolute -top-2 -right-2 text-red-400 cursor-pointer text-lg bg-white rounded-full"
                  />
                )}
              </div>

              <input
                name="nombre"
                value={form.nombre}
                onChange={handleChange}
                className={`w-full mb-3 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400`}
                placeholder="Nombre"
              />

              <input
                name="correo"
                value={form.correo}
                onChange={handleChange}
                className="w-full mb-3 p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400 "
                placeholder="Correo"
              />

              <input
                type="file"
                name="foto"
                accept="image/*"
                onChange={handleChange}
                className="w-full mb-3 cursor-pointer"
              />
            
              <div className="flex justify-end gap-2 mt-4">
                <button
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSubmit}
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 cursor-pointer"
                >
                  Guardar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal para ampliar imagen */}
        {imagenAmpliada && (
          <div
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center"
            onClick={() => setImagenAmpliada(false)}
          >
            <img
              src={`http://localhost:3001/uploads/${admin.foto}`}
              alt="Foto ampliada"
              className="max-w-full max-h-[90vh] rounded-lg shadow-2xl border-4 border-white"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Perfil;
