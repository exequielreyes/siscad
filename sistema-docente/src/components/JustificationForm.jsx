import { useContext, useEffect, useState } from "react";
import Layout from "../components/Layout";
import { getProfesores } from "../services/profesorService";
import { getJustificaciones } from "../services/justificacionesService";
import { actualizarEstadoJustificacion } from "../services/justificacionesService";
import Swal from "sweetalert2";
import { ThemeContext } from "../context/ThemeContext";
import { useSearchParams } from "react-router-dom"; // al inicio del archivo


const JustificationForm = () => {
  const [profesores, setProfesores] = useState([]);
  const [selectedProfesor, setSelectedProfesor] = useState("");
  const [justificaciones, setJustificaciones] = useState([]);
  const [selectedEstado, setSelectedEstado] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const [searchParams] = useSearchParams();


  const { theme } = useContext(ThemeContext);

  const manejarCambioEstado = async (id, nuevoEstado) => {
    try {
      await actualizarEstadoJustificacion(id, nuevoEstado);

      Swal.fire({
        icon: "success",
        title: `Justificación ${nuevoEstado}`,
        text: `La justificación fue ${nuevoEstado} correctamente.`,
        timer: 2000,
        showConfirmButton: false,
      });
      // Actualizar el estado localmente sin tener que recargar todo
      setJustificaciones((prev) =>
        prev.map((j) => (j.id === id ? { ...j, estado: nuevoEstado } : j))
      );
    } catch (error) {
      console.error("Error al actualizar estado:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "No se pudo actualizar el estado.",
      });
    }
  };

  const getEstadoStyle = (estado) => {
    switch (estado) {
      case "pendiente":
        return "bg-yellow-100 text-yellow-800";
      case "aprobado":
        return "bg-green-100 text-green-800";
      case "rechazado":
        return "bg-red-100 text-red-800";
      default:
        return "";
    }
  };

  useEffect(() => {
    const fetchProfesores = async () => {
      try {
        const res = await getProfesores();
        setProfesores(res.data);
      } catch (error) {
        console.error("Error al cargar profesores:", error);
      }
    };

    const fetchJustificaciones = async () => {
      try {
        const res = await getJustificaciones();
        setJustificaciones(res.data);
      } catch (error) {
        console.error("Error al cargar justificaciones:", error);
      }
    };

    fetchProfesores();
    fetchJustificaciones();
  }, []);


  useEffect(() => {
  const idProfesor = searchParams.get("idProfesor");
  const fechaParam = searchParams.get("fecha"); 

  if (idProfesor) {
    setSelectedProfesor(idProfesor);
  }

  if (fechaParam) {
    const scrollTimeout = setTimeout(() => {
      const elemento = document.getElementById(`justificacion-${fechaParam}`);
      if (elemento) {
        elemento.scrollIntoView({ behavior: "smooth", block: "start" });
        elemento.classList.add("bg-yellow-100", "ring", "ring-yellow-400");

        setTimeout(() => {
          elemento.classList.remove("bg-yellow-100", "ring", "ring-yellow-400");
        }, 3000);
      }
    }, 700); // tiempo para esperar a que se renderice la lista

    return () => clearTimeout(scrollTimeout);
  }
}, [justificaciones, searchParams]);


  return (
    <Layout>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">
          Historial de Justificaciones
        </h1>

        {/* Filtros */}
        <div className="flex flex-wrap gap-4 mb-6">
          <select
            className={`border cursor-pointer rounded p-2 w-48 ${
              theme === "dark" ? "bg-[#202427]" : ""
            }  `}
            value={selectedProfesor}
            onChange={(e) => setSelectedProfesor(e.target.value)}
          >
            <option value="">Todos los profesores</option>
            {profesores.map((prof) => (
              <option key={prof.idProfesor} value={prof.idProfesor}>
                {prof.nombre}
              </option>
            ))}
          </select>
          <select
            className={`border rounded p-2 w-48 cursor-pointer ${
              theme === "dark" ? "bg-[#202427]" : ""
            }  `}
            value={selectedEstado}
            onChange={(e) => setSelectedEstado(e.target.value)}
          >
            <option value="">Todos los estados</option>
            <option value="pendiente">Pendiente</option>
            <option value="aprobado">Aprobado</option>
            <option value="rechazado">Rechazado</option>
          </select>
          {/* <select
            className={`border rounded p-2 w-48 cursor-pointer ${
              theme === "dark" ? "bg-[#202427]" : ""
            }  `}
          >
            <option>Últimos 30 días</option>
          </select> */}
        </div>

        {/* Justificaciones */}
        <div className="flex flex-col gap-4">
          {(() => {
            const justificacionesFiltradas = justificaciones.filter(
              (j) =>
                (!selectedProfesor || j.idProfesor == selectedProfesor) &&
                (!selectedEstado || j.estado === selectedEstado)
            );

            const totalPages = Math.ceil(
              justificacionesFiltradas.length / itemsPerPage
            );
            const startIndex = (currentPage - 1) * itemsPerPage;
            const currentItems = justificacionesFiltradas.slice(
              startIndex,
              startIndex + itemsPerPage
            );

            if (justificacionesFiltradas.length === 0) {
              return (
                <p className="text-center text-gray-500">
                  No se encontraron justificaciones para los filtros
                  seleccionados.
                </p>
              );
            }

            return (
              <>
                {currentItems.map((item) => (
                  <div
                    key={item.id}
                    className={`rounded-md border p-4 shadow-sm ${
                      theme === "dark" ? "bg-dark" : "bg-white"
                    }`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <h2 className="font-bold text-lg">{item.nombre}</h2>
                        <p className="text-sm text-gray-500">
                          {new Date(item.fechaInicio).toLocaleDateString()} -{" "}
                          {new Date(item.fechaFin).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 text-sm font-medium rounded-full ${getEstadoStyle(
                          item.estado
                        )}`}
                      >
                        {item.estado
                          ? item.estado.charAt(0).toUpperCase() +
                            item.estado.slice(1)
                          : "Sin estado"}
                      </span>
                    </div>

                    <div className="mt-3">
                      <p className="font-bold">{item.tipoAusencia}</p>
                      <p
                        className={`text-sm mt-1 ${
                          theme === "dark" ? "text-gray-400" : "text-gray-700"
                        }`}
                      >
                        {item.observaciones || "Sin observaciones"}
                      </p>

                      <p className="text-sm text-gray-500 mt-2">
                        Registrado:{" "}
                        {new Date(item.fechaRegistro).toLocaleString()} ·{" "}
                        {item.archivo && (
                          <a
                            href={`http://localhost:3001/uploads/${item.archivo}`}
                            target="_blank"
                            className="text-blue-600 hover:underline"
                            rel="noreferrer"
                          >
                            Ver documento
                          </a>
                        )}
                      </p>

                      {item.estado === "pendiente" && (
                        <div className="flex gap-3 mt-4">
                          <button
                            className={`px-4 py-1 text-sm border border-gray-300 rounded cursor-pointer ${
                              theme === "dark"
                                ? "text-gray-300 hover:bg-gray-100 hover:text-gray-700"
                                : "text-gray-700 hover:bg-gray-300"
                            }`}
                            onClick={() =>
                              manejarCambioEstado(item.id, "rechazado")
                            }
                          >
                            Rechazar
                          </button>
                          <button
                            className="px-4 py-1 text-sm text-white bg-green-600 rounded hover:bg-green-700 cursor-pointer"
                            onClick={() =>
                              manejarCambioEstado(item.id, "aprobado")
                            }
                          >
                            Aprobar
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {/* Paginación */}
                <div className="flex justify-center  gap-2 mt-6">
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className={`px-4 py-2 rounded-full cursor-pointer text-sm font-medium transition disabled:opacity-50 ${
                      theme === "dark"
                        ? "bg-gray-700 text-white hover:bg-gray-600"
                        : "bg-gray-200 hover:bg-gray-300"
                    }`}
                  >
                    Anterior
                  </button>

                  {[...Array(totalPages)].map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentPage(idx + 1)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition cursor-pointer ${
                        currentPage === idx + 1
                          ? "bg-[#1e323f] text-white"
                          : theme === "dark"
                          ? "bg-gray-700 text-white hover:bg-gray-600"
                          : "bg-gray-200 hover:bg-gray-300"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}

                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition disabled:opacity-50 cursor-pointer ${
                      theme === "dark"
                        ? "bg-gray-700 text-white hover:bg-gray-600"
                        : "bg-gray-200 hover:bg-gray-300"
                    }`}
                  >
                    Siguiente
                  </button>
                </div>
              </>
            );
          })()}
        </div>
      </div>
    </Layout>
  );
};

export default JustificationForm;
