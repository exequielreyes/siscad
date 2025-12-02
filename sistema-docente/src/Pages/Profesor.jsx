import React, { useContext, useEffect, useState } from "react";
import Swal from "sweetalert2";
import * as profesorService from "../services/profesorService";
import { getCursos } from "../services/cursoService";
import Layout from "../components/Layout";
import ModalProfesor from "../components/ModalProfesor";
import ModalDetalleProfesor from "../components/ModalDetalleProfesor";
import {
  FaEdit,
  FaPlus,
  FaSearch,
  FaTrash,
  FaSortAlphaDown,
  FaSortAlphaUp,
} from "react-icons/fa";
import { ThemeContext } from "../context/ThemeContext";

function Profesor() {
  const [profesores, setProfesores] = useState([]);
  const [nombre, setNombre] = useState("");
  const [dni, setDni] = useState("");
  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState("");
  const [cursos, setCursos] = useState([]);
  const [turno, setTurno] = useState("");
  const [foto, setFoto] = useState(null);

  const [cursosDisponibles, setCursosDisponibles] = useState([]);
  const [idProfesor, setIdProfesor] = useState(null);
  const [editar, setEditar] = useState(false);
  const [mostrarModal, setMostrarModal] = useState(false);

  const [mostrarModalDetalle, setMostrarModalDetalle] = useState(false);
  const [profesorDetalle, setProfesorDetalle] = useState(null);

  const [busqueda, setBusqueda] = useState("");
  const [ordenAlfabeticoAscendente, setOrdenAlfabeticoAscendente] =
    useState(true);
  const [filtroTurno, setFiltroTurno] = useState("");
  const [ordenFecha, setOrdenFecha] = useState("");
  const [paginaActual, setPaginaActual] = useState(1);
  const profesoresPorPagina = 8;

  const { theme } = useContext(ThemeContext);

  const limpiarCampos = () => {
    setNombre("");
    setDni("");
    setCorreo("");
    setTelefono("");
    // setCurso("");
    setCursos([]);
    setTurno("");
    setIdProfesor("");
    setEditar(false);
  };

  const cargarProfesores = () => {
    profesorService.getProfesores().then((res) => {
      
      const profesoresConCursos = res.data.map((profesor) => ({
        ...profesor,
        curso: profesor.curso || [], 
      }));
      setProfesores(profesoresConCursos);
    });
  };

  useEffect(() => {
    const fetchCursos = async () => {
      try {
        const cursos = await getCursos(); 
        console.log("Cursos recibidos:", cursos);
        setCursosDisponibles(cursos.data); // Guardamos los cursos en el estado
      } catch (error) {
        console.error("Error al cargar cursos:", error);
      }
    };

    fetchCursos();
  }, []);

  const handleGuardar = (e) => {
    e.preventDefault();
    if (!nombre || !dni || !correo || !telefono || cursos.length === 0) {
      Swal.fire("Completa todos los campos", "", "warning");
      return;
    }

    const formData = new FormData();
    formData.append("nombre", nombre);
    formData.append("dni", dni);
    formData.append("correo", correo);
    formData.append("telefono", telefono);
    formData.append("turno", turno);
    cursos.forEach((c) => formData.append("cursos[]", c));
    if (foto) formData.append("foto", foto);

    profesorService
      .createProfesor(formData)
      .then(() => {
        cargarProfesores();
        limpiarCampos();
        Swal.fire("Docente guardado con éxito", "", "success");
      })
      .catch((error) => {
        console.error("Error al guardar profesor:", error);
        Swal.fire("Error al guardar profesor", "", "error");
      });
  };

  
  const handleActualizar = (e) => {
    e.preventDefault();
    if (
      !idProfesor ||
      !nombre ||
      !dni ||
      !correo ||
      !telefono ||
      cursos.length === 0
    ) {
      Swal.fire("Completa todos los campos", "", "warning");
      return;
    }

    const formData = new FormData();
    formData.append("idProfesor", idProfesor);
    formData.append("nombre", nombre);
    formData.append("dni", dni);
    formData.append("correo", correo);
    formData.append("telefono", telefono);
    formData.append("turno", turno);
    cursos.forEach((c) => formData.append("cursos[]", c));
    if (foto) formData.append("foto", foto); // Solo si se seleccionó una nueva

    profesorService
      .updateProfesor(formData)
      .then(() => {
        cargarProfesores();
        limpiarCampos();
        Swal.fire("Docente actualizado con éxito", "", "success");
      })
      .catch((err) => {
        console.error("Error al actualizar:", err);
        Swal.fire("Error al actualizar profesor", "", "error");
      });
  };

  const handleEliminar = (profesor) => {
    Swal.fire({
      title: "¿Eliminar?",
      text: `¿Seguro que deseas eliminar a ${profesor.nombre}?`,
      icon: "warning",
      showCancelButton: true,
    }).then((res) => {
      if (res.isConfirmed) {
        profesorService.desactivarProfesor(profesor.idProfesor).then(() => {
          cargarProfesores();
          Swal.fire("Eliminado", "", "success");
        });
      }
    });
  };

  const handleEditar = (profesor) => {
    setEditar(true);
    setNombre(profesor.nombre);
    setDni(profesor.dni);
    setCorreo(profesor.correo);
    setTelefono(profesor.telefono);
    setCursos(
      profesor.curso ? profesor.curso.map((c) => c.idCurso.toString()) : []
    );
    setTurno(profesor.turno || "");
    setIdProfesor(profesor.idProfesor);
    setFoto(profesor.foto); // Si no selecciona otra, mantiene la actual

    setMostrarModal(true);
  };

  const verDetalleProfesor = (profesor) => {
    setProfesorDetalle(profesor);
    setMostrarModalDetalle(true);
  };

  const profesoresFiltrados = profesores
    .filter(
      (prof) =>
        (prof.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
          prof.dni.toString().includes(busqueda)) &&
        (filtroTurno === "" || prof.turno === filtroTurno)
    )
    .sort((a, b) => {
      // Ordenar por fecha 
      if (ordenFecha === "recientes") {
        return b.idProfesor - a.idProfesor; // más alto = más reciente
      }
      if (ordenFecha === "antiguos") {
        return a.idProfesor - b.idProfesor; // más bajo = más antiguo
      }

      const nombreA = a.nombre.toLowerCase();
      const nombreB = b.nombre.toLowerCase();
      if (nombreA < nombreB) return ordenAlfabeticoAscendente ? -1 : 1;
      if (nombreA > nombreB) return ordenAlfabeticoAscendente ? 1 : -1;
      return 0;
    });

  const toggleOrden = () => {
    setOrdenAlfabeticoAscendente(!ordenAlfabeticoAscendente);
  };

  const indexUltimo = paginaActual * profesoresPorPagina;
  const indexPrimero = indexUltimo - profesoresPorPagina;
  const profesoresPagina = profesoresFiltrados.slice(indexPrimero, indexUltimo);
  const totalPaginas = Math.ceil(
    profesoresFiltrados.length / profesoresPorPagina
  );

  useEffect(() => {
    cargarProfesores();
    // cargarCursos();
  }, []);

  return (
    <Layout>
      <div className="p-6">
        <div className="mb-4">
          <h1 className="text-2xl font-bold mb-2">Profesores</h1>
          <button
            className="bg-[#1f8f4d] text-white px-4 py-2 rounded-lg hover:bg-green-700 cursor-pointer flex items-center gap-2 "
            onClick={() => {
              limpiarCampos();
              setMostrarModal(true);
            }}
          >
            <FaPlus />
            Agregar
          </button>
        </div>

        {/* Búsqueda y Filtros  */}
        <div className="mb-6 flex justify-between items-center gap-4">
          <div className="relative w-full lg:w-1/2">
            <FaSearch className="absolute top-3 left-3 text-gray-500" />
            <input
              type="text"
              className="w-full border border-gray-300 px-9 py-2 rounded-full focus:outline-none focus:ring-1 focus:ring-[#1f8f4d]"
              placeholder="Buscar por nombre o DNI"
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setPaginaActual(1);
              }}
            />
          </div>

          <div className="flex items-center gap-3">
            {/* <span className="text-sm font-bold">Filtrar por:</span> */}
            <select
              value={filtroTurno}
              onChange={(e) => setFiltroTurno(e.target.value)}
              className={`border border-gray-300 px-4 py-2 rounded-full text-sm focus:outline-none focus:ring-1 focus:ring-[#1f8f4d] cursor-pointer ${
                theme === "dark" ? "bg-[#202427]" : ""
              }`}
            >
              <option value="">Todos los turnos</option>
              <option value="mañana">Mañana</option>
              <option value="tarde">Tarde</option>
            </select>

            <select
              value={ordenFecha}
              onChange={(e) => setOrdenFecha(e.target.value)}
              className={`border border-gray-300 px-4 py-2 rounded-full text-sm focus:outline-none focus:ring-1 focus:ring-[#1f8f4d] cursor-pointer ${
                theme === "dark" ? "bg-[#202427]" : ""
              }`}
            >
              <option value="">Ordenar por fecha</option>
              <option value="recientes">Más recientes</option>
              <option value="antiguos">Más antiguos</option>
            </select>

            <button
              className={`  px-4 py-2 rounded-full text-sm flex items-center gap-2 cursor-pointer border transition  ${
                theme === "dark"
                  ? "border border-gray-700 rounded-full hover:bg-gray-600"
                  : " hover:rounded-full hover:bg-gray-100"
              } `}
              onClick={toggleOrden}
              title="Ordenar alfabéticamente"
            >
              {ordenAlfabeticoAscendente ? (
                <FaSortAlphaDown />
              ) : (
                <FaSortAlphaUp />
              )}
              {ordenAlfabeticoAscendente ? "A-Z" : "Z-A"}
            </button>
          </div>
        </div>

       <table className="w-full table-auto">
  <thead className="bg-[#1E323F] text-white ">
    <tr>
      <th className="px-4 py-3 text-left">#</th>
      <th className="px-4 py-3 text-left">Nombre</th>
      <th className="px-4 py-3 text-left">DNI</th>
      <th className="px-4 py-3 text-left">Curso</th>
      <th className="px-4 py-3 text-center">Acciones</th>
    </tr>
  </thead>
  <tbody className={` ${
      theme === "dark" ? "text-gray-200" : "text-gray-700"
    }`}>
    {profesoresPagina.length > 0 ? (
      profesoresPagina.map((profesor) => (
        <tr
          key={profesor.idProfesor}
          className={`border-b transition-colors ${
            theme === "dark"
              ? "border-gray-700 hover:bg-gray-700"
              : "border-gray-200 hover:bg-gray-300"
          }`}
        >
          <td className="py-3 px-4">
            {profesor.foto ? (
              <img
                src={`http://localhost:3001/uploads/${profesor.foto}`}
                alt="foto"
                className="w-10 h-10 object-cover rounded-full"
              />
            ) : (
              <span className="text-gray-400 italic">Sin foto</span>
            )}
          </td>
          <td
            className="py-3 px-4 font-medium cursor-pointer hover:underline"
            onClick={() => verDetalleProfesor(profesor)}
          >
            {profesor.nombre}
          </td>
          <td className="py-3 px-4">{profesor.dni}</td>
          <td className="py-3 px-4">
            {profesor.curso?.length > 0
              ? profesor.curso.map((c) => c.nombre).join(", ")
              : "No asignado"}
          </td>
          <td className="py-3 px-4 text-center">
            <button
              className="text-blue-600 hover:text-blue-800 mr-3 cursor-pointer"
              onClick={() => handleEditar(profesor)}
            >
              <FaEdit size={18} />
            </button>
            <button
              className="text-red-600 hover:text-red-800 cursor-pointer"
              onClick={() => handleEliminar(profesor)}
            >
              <FaTrash size={18} />
            </button>
          </td>
        </tr>
      ))
    ) : (
      <tr>
        <td colSpan="5" className="text-center py-5 text-gray-400 italic">
          No se encontró ningún profesor con ese nombre o DNI.
        </td>
      </tr>
    )}
  </tbody>
</table>

        {/* PAGINACIÓN */}
        <div className="flex justify-center mt-6 gap-2">
          <button
            onClick={() => setPaginaActual((prev) => Math.max(prev - 1, 1))}
            disabled={paginaActual === 1}
            className={`px-4 py-2 rounded-full cursor-pointer text-sm font-medium transition disabled:opacity-50 ${
              theme === "dark"
                ? "bg-gray-700 text-white hover:bg-gray-600"
                : "bg-gray-200 hover:bg-gray-300"
            }`}
          >
            Anterior
          </button>

          {[...Array(totalPaginas)].map((_, i) => (
            <button
              key={i}
              onClick={() => setPaginaActual(i + 1)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition cursor-pointer ${
                paginaActual === i + 1
                  ? "bg-[#1e323f] text-white"
                  : theme === "dark"
                  ? "bg-gray-700 text-white hover:bg-gray-600"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              {i + 1}
            </button>
          ))}

          <button
            onClick={() =>
              setPaginaActual((prev) => Math.min(prev + 1, totalPaginas))
            }
            disabled={paginaActual === totalPaginas}
            className={`px-4 py-2 rounded-full text-sm font-medium transition disabled:opacity-50 cursor-pointer ${
              theme === "dark"
                ? "bg-gray-700 text-white hover:bg-gray-600"
                : "bg-gray-200 hover:bg-gray-300"
            }`}
          >
            Siguiente
          </button>
        </div>

        <ModalProfesor
          isOpen={mostrarModal}
          onClose={() => {
            limpiarCampos();
            setMostrarModal(false);
          }}
          nombre={nombre}
          dni={dni}
          correo={correo}
          telefono={telefono}
          curso={cursos}
          turno={turno}
          setNombre={setNombre}
          setDni={setDni}
          setCorreo={setCorreo}
          setTelefono={setTelefono}
          setCurso={setCursos}
          setTurno={setTurno}
          setFoto={setFoto}
          cursosDisponibles={cursosDisponibles}
          handleGuardar={(e) => {
            handleGuardar(e);
            setMostrarModal(false);
          }}
          handleActualizar={(e) => {
            handleActualizar(e);
            setMostrarModal(false);
          }}
          editar={editar}
          limpiarCampos={limpiarCampos}
        />

          {/* Modal para ver detalle */}
        <ModalDetalleProfesor
          isOpen={mostrarModalDetalle}
          onClose={() => setMostrarModalDetalle(false)}
          profesor={profesorDetalle}
        />

      </div>
    </Layout>
  );
}

export default Profesor;
