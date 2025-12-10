import React, { useContext, useEffect, useState } from "react";
import Layout from "../components/Layout";
import axios from "axios";
import Select from "react-select";
import { FaSearch } from "react-icons/fa";
import Swal from "sweetalert2";
import "../Asistencia.css";
import { ThemeContext } from "../context/ThemeContext";

const Asistencia = () => {
  const [profesores, setProfesores] = useState([]);
  const [profesor, setProfesor] = useState(null);
  const [curso, setCurso] = useState("");
  const [asistencia, setAsistencia] = useState(null);
  const [observacion, setObservacion] = useState("");
  const [estado, setEstado] = useState("Presente");
  const [turno, setTurno] = useState("");

  const [tipoAusencia, setTipoAusencia] = useState("");
  const [mostrarModal, setMostrarModal] = useState(false);
  const [justificacion, setJustificacion] = useState({
    profesor: null,
    fechaInicio: "",
    fechaFin: "",
    tipo: "",
    archivo: null,
    observaciones: "",
  });

  const [justificacionRegistrada, setJustificacionRegistrada] = useState(false);

  const { theme } = useContext(ThemeContext);

  useEffect(() => {
    const cargarProfesores = async () => {
      try {
        const response = await axios.get("http://localhost:3001/profesor");
        setProfesores(response.data);
      } catch (error) {
        console.error("Error al cargar profesores:", error);
      }
    };

    cargarProfesores();
  }, []);

  const profesoresFiltrados = turno
    ? profesores.filter((prof) => prof.turno === turno)
    : profesores;

  const opcionesProfesores = profesoresFiltrados.map((prof) => ({
    value: prof.idProfesor,
    label: prof.nombre,
  }));


  const handleProfesorChange = async (opcion) => {
    setProfesor(opcion);
    setJustificacionRegistrada(false);
    if (opcion) {
      const profesorSeleccionado = profesores.find(
        (prof) => prof.idProfesor === opcion.value
      );
      const cursosProfesor = profesorSeleccionado?.curso;
      if (Array.isArray(cursosProfesor)) {
        const primerCurso = cursosProfesor[0]?.nombre || "";
        setCurso(primerCurso);
        if (primerCurso) {
          await verificarAsistencia(opcion.value, primerCurso);
        }
      } else if (
        typeof cursosProfesor === "object" &&
        cursosProfesor !== null
      ) {
        setCurso(cursosProfesor.nombre);
        if (cursosProfesor.nombre) {
          await verificarAsistencia(opcion.value, cursosProfesor.nombre);
        }
      } else {
        setCurso(cursosProfesor || "");
      }

      // setAsistencia(null);
      // setObservacion("");
    } else {
      setCurso("");
      setAsistencia(null);
      setObservacion("");
      setEstado("Presente");
      setTipoAusencia("");
    }
  };

  const handleCursoChange = (event) => {
    const nuevoCurso = event.target.value;
    setCurso(nuevoCurso);

    if (profesor && nuevoCurso) {
      verificarAsistencia(profesor.value, nuevoCurso);
    }
  };

  const verificarAsistencia = async (idProfesor, curso) => {
    try {
      const response = await axios.get(
        `http://localhost:3001/asistencia/verificar?idProfesor=${idProfesor}&curso=${curso}`
      );
      const data = Array.isArray(response.data)
        ? response.data[0]
        : response.data;
      if (data) {
        setAsistencia({
          ...data,
          id: data.idAsistencia,
        });
        setObservacion(data.observacion || "");
        setEstado(data.estado || "Presente");
      } else {
        setAsistencia(null);
        setObservacion("");
        setEstado("Presente");
      }
    } catch (error) {
      console.error("Error al verificar asistencia:", error);
    }
  };



useEffect(() => {
    if (profesor && curso) {
      verificarAsistencia(profesor.value, curso);
    }
  }, [profesor, curso]);

  //tendra una hora permitida de poner la asistencia
  // const horaPermitida = (turno) => {
  //   const ahora = new Date();
  //   const horaActual = ahora.getHours();

  //   if (turno === "mañana") {
  //     return horaActual >= 8 && horaActual <= 13;
  //   }

  //   if (turno === "tarde") {
  //     return horaActual >= 14 && horaActual < 20;
  //   }

  //   return false;
  // };

  const registrarHoraEntrada = async () => {
    // if (!horaPermitida(turno)) {
    //   Swal.fire(
    //     "Fuera de horario",
    //     "Solo se puede registrar entrada de 08:00 a 13:00 para turno mañana y de 14:00 a 20:00 para turno tarde.",
    //     "warning"
    //   );
    //   return;
    // }

    if (!asistencia) {
      const result = await Swal.fire({
        title: "¿Registrar entrada?",
        text: "¿Estás seguro de registrar la hora de entrada?",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Sí, registrar",
        cancelButtonText: "Cancelar",
      });

      if (result.isConfirmed) {
        try {
          const response = await axios.post(
            "http://localhost:3001/asistencia/entrada",
            {
              idProfesor: profesor.value,
              curso,
              observacion,
            }
          );
          // setAsistencia(response.data);
          setAsistencia({
            ...response.data,
            id: response.data.id,
          });
          Swal.fire("Éxito", "Hora de entrada registrada.", "success");
        } catch (error) {
          console.error("Error al registrar entrada:", error);
          Swal.fire("Error", "No se pudo registrar la entrada.", "error");
        }
      }
    } else {
      Swal.fire(
        "Aviso",
        "Ya existe una entrada registrada para este profesor y curso.",
        "info"
      );
    }
  };

  const registrarHoraSalida = async () => {
    // if (!horaPermitida(turno)) {
    //   Swal.fire(
    //     "Fuera de horario",
    //     "Solo se puede registrar salida de 08:00 a 13:00 para turno mañana y de 14:00 a 20:00 para turno tarde.",
    //     "warning"
    //   );
    //   return;
    // }

    if (!asistencia) {
      Swal.fire("Aviso", "Primero debe registrar la hora de entrada.", "info");
      return;
    }

    if (asistencia.horaSalida) {
      Swal.fire(
        "Aviso",
        "Ya existe una hora de salida registrada para este profesor y curso.",
        "info"
      );
      return;
    }

    const result = await Swal.fire({
      title: "¿Registrar salida?",
      text: "¿Estás seguro de registrar la hora de salida?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Sí, registrar",
      cancelButtonText: "Cancelar",
    });

    if (result.isConfirmed) {
      try {
        const response = await axios.put(
          `http://localhost:3001/asistencia/salida/${asistencia.id}`,
          { observacion }
        );
        setAsistencia(response.data);
        Swal.fire("Éxito", "Hora de salida registrada.", "success");
      } catch (error) {
        console.error("Error al registrar salida:", error);
        Swal.fire("Error", "No se pudo registrar la salida.", "error");
      }
    }
  };

//FUNCIONA PERFECTO
//  const registrarAusencia = async () => {
//     if (!profesor || !curso) return;

//     try {
//       const fechaHoy = new Date().toISOString().split("T")[0];

//       // Verificamos si ya existe
//       const responseVerificacion = await axios.get(
//         `http://localhost:3001/asistencia/verificar?idProfesor=${profesor.value}&curso=${curso}`
//       );

//       const data = Array.isArray(responseVerificacion.data)
//         ? responseVerificacion.data[0]
//         : responseVerificacion.data;

//       if (data && data.estado === "Ausente") {
//         Swal.fire({
//           title: "Aviso",
//           text: "Ya se registró la ausencia para este profesor y curso hoy.",
//           icon: "info",
//         });
//         setAsistencia({
//           ...data,
//           id: data.idAsistencia,
//         });
        
//         setObservacion(data.observacion || "");
//         setEstado(data.estado || "Ausente");
//         return;
//       }

//       if (data && data.estado === "Presente") {
//         Swal.fire(
//           "Aviso",
//           "Este profesor ya tiene una asistencia registrada como presente.",
//           "info"
//         );
//         setAsistencia({
//           ...data,
//           id: data.idAsistencia,
//         });
//         setObservacion(data.observacion || "");
//         setEstado(data.estado || "Presente");
//         return;
//       }

//       // Registrar ausencia manual (usa lógica backend para ver si está justificada)
//       const response = await axios.post("http://localhost:3001/asistencia/ausencia", {
//         idProfesor: profesor.value,
//         curso,
//         fecha: fechaHoy,
//         observacion: observacion?.trim() || "",
//       });

//       Swal.fire("Éxito", "Ausencia registrada con éxito.", "success");

//       // ✅ Guardamos y mostramos el resumen
//       setAsistencia({
//         ...response.data,
//         id: response.data.idAsistencia,
//       });
//       setObservacion(response.data.observacion || "");
//       setEstado("Ausente");
//     } catch (error) {
//       if (error.response?.status === 409 && error.response.data?.asistencia) {
//         const asistenciaExistente = error.response.data.asistencia;
//         Swal.fire("Aviso", "Ya existe una ausencia registrada para este profesor y curso.", "info");

//         setAsistencia({
//           ...asistenciaExistente,
//           id: asistenciaExistente.idAsistencia,
//         });
//         setObservacion(asistenciaExistente.observacion || "");
//         setEstado("Ausente");
//       } else {
//         console.error("Error al registrar ausencia:", error);
//         Swal.fire("Error", "No se pudo registrar la ausencia.", "error");
//       }
//     }
//   };



const registrarAusencia = async () => {
  if (!profesor || !curso) return;

  const fechaHoy = new Date().toISOString().split("T")[0];

  try {
    // Paso 1: Verificar si ya existe asistencia
    const responseVerificacion = await axios.get(
      `http://localhost:3001/asistencia/verificar?idProfesor=${profesor.value}&curso=${curso}`
    );

    const data = Array.isArray(responseVerificacion.data)
      ? responseVerificacion.data[0]
      : responseVerificacion.data;

    if (data && data.estado === "Ausente") {
      Swal.fire({
        title: "Aviso",
        text: "Ya se registró la ausencia para este profesor y curso hoy.",
        icon: "info",
      });
      setAsistencia({
        ...data,
        id: data.idAsistencia,
      });
      setObservacion(data.observacion || "");
      setEstado(data.estado || "Ausente");
      return;
    }

    if (data && data.estado === "Presente") {
      Swal.fire(
        "Aviso",
        "Este profesor ya tiene una asistencia registrada como presente.",
        "info"
      );
      setAsistencia({
        ...data,
        id: data.idAsistencia,
      });
      setObservacion(data.observacion || "");
      setEstado(data.estado || "Presente");
      return;
    }

    // Paso 2: Verificar si existe justificación para la fecha
    const justificacionRes = await axios.get("http://localhost:3001/justificaciones/verificar", {
      params: {
        idProfesor: profesor.value,
        fecha: fechaHoy,
      },
    });

    let observacionFinal = observacion?.trim();
    if (!observacionFinal) {
      if (justificacionRes.data.justificada) {
        observacionFinal = `Justificada: ${justificacionRes.data.tipo}`;
      } else {
        observacionFinal = "Injustificado";
      }
    }

    // Paso 3: Registrar ausencia con observación ajustada
    const response = await axios.post("http://localhost:3001/asistencia/ausencia", {
      idProfesor: profesor.value,
      curso,
      observacion: observacionFinal,
    });

    Swal.fire("Éxito", "Ausencia registrada con éxito.", "success");

    // Guardamos y mostramos el resumen
    setAsistencia({
      ...response.data,
      id: response.data.idAsistencia,
    });
    setObservacion(response.data.observacion || "");
    setEstado("Ausente");

  } catch (error) {
    if (error.response?.status === 409 && error.response.data?.asistencia) {
      const asistenciaExistente = error.response.data.asistencia;
      Swal.fire("Aviso", "Ya existe una ausencia registrada para este profesor y curso.", "info");

      setAsistencia({
        ...asistenciaExistente,
        id: asistenciaExistente.idAsistencia,
      });
      setObservacion(asistenciaExistente.observacion || "");
      setEstado("Ausente");
    } else {
      console.error("Error al registrar ausencia:", error);
      Swal.fire("Error", "No se pudo registrar la ausencia.", "error");
    }
  }
};


  const registrarJustificacion = async () => {
    if (
      !justificacion.profesor ||
      !justificacion.fechaInicio ||
      !justificacion.fechaFin ||
      !justificacion.tipo
    ) {
      Swal.fire(
        "Error",
        "Por favor completa todos los campos obligatorios.",
        "error"
      );
      return;
    }

    const formData = new FormData();
    formData.append("idProfesor", justificacion.profesor);
    formData.append("fechaInicio", justificacion.fechaInicio);
    formData.append("fechaFin", justificacion.fechaFin);
    formData.append("tipoAusencia", justificacion.tipo);
    formData.append("observaciones", justificacion.observaciones);
    if (justificacion.archivo) {
      formData.append("archivo", justificacion.archivo);
    }

    try {
      const response = await axios.post(
        "http://localhost:3001/justificaciones",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      console.log("Respuesta del backend:", response.data);

      Swal.fire("Éxito", "Justificación registrada correctamente", "success");
      setJustificacionRegistrada(true);
      setMostrarModal(false);
      // setJustificacionRegistrada(true);
      setJustificacion({
        profesor: null,
        fechaInicio: "",
        fechaFin: "",
        tipo: "",
        archivo: null,
        observaciones: "",
      });
    } catch (error) {
      console.error("Error al registrar justificación:", error);
      if (error.response && error.response.status === 409) {
    Swal.fire(
      "Justificación duplicada",
      "Ya existe una justificación registrada para esa fecha.",
      "warning"
    );
  } else {
    Swal.fire("Error", "No se pudo registrar la justificación", "error");
  }
    }
  };

  return (
    <Layout>
      <div className="w-full px-6 pt-10">
        <h1 className="text-2xl font-bold mb-8 ">Lista de asistencia</h1>
        <div className="flex flex-col items-center justify-start">
          {/* Select filtro de turno */}
          <select
            value={turno}
            onChange={(e) => {
              setTurno(e.target.value);
              setProfesor(null);
              setObservacion("");
              setAsistencia(null);
              setCurso([]);

              setJustificacionRegistrada(false); // Oculta el cartel verde
    setTipoAusencia(""); // Resetea el radio button
            }}
            className={`mb-4 w-96 p-2 rounded-md cursor-pointer  ${ theme === 'dark' ? 'bg-[#202427] border' : 'bg-gray-200 text-black' }`}
          >
            <option value="">Todos los turnos</option>
            <option value="mañana">Mañana</option>
            <option value="tarde">Tarde</option>
          </select>

          <div className="relative mb-6 w-96 z-50">
            <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
            <Select
              options={opcionesProfesores}
              value={profesor}
              onChange={handleProfesorChange}
              placeholder="Selecciona un profesor"
              isClearable
              className="text-black"
              styles={
    theme === 'dark'
      ? {
          control: (base, state) => ({
            ...base,
            backgroundColor: '#202427',
            color: '#fff',
            borderColor: state.isFocused ? '#666' : '#fff',
            boxShadow: state.isFocused ? '0 0 0 1px #ccc' : 'none',
            cursor: "pointer",
          }),
          singleValue: (base) => ({
            ...base,
            color: '#fff',
          }),
          placeholder: (base) => ({
            ...base,
            color: '#aaa',
          }),
          menu: (base) => ({
            ...base,
            backgroundColor: '#202427',
            color: '#fff',
          }),
          option: (base, state) => ({
            ...base,
            backgroundColor: state.isFocused ? '#333' : '#202427',
            color: '#fff',
            cursor: 'pointer',
          }),
         
          } : {}}
            />
          </div>
          {profesor &&
          Array.isArray(
            profesores.find((p) => p.idProfesor === profesor.value)?.curso
          ) ? (
            <select
              value={curso}
              onChange={handleCursoChange}
              className="mb-4 w-80 p-2 rounded-md bg-gray-200 text-black"
            >
              {profesores
                .find((p) => p.idProfesor === profesor.value)
                ?.curso.map((c, index) => (
                  <option key={index} value={c.nombre}>
                    {c.nombre}
                  </option>
                ))}
            </select>
          ) : (
            <input
              type="text"
              placeholder="Curso"
              value={curso}
              onChange={handleCursoChange}
              className={`mb-4 w-80 p-2 rounded-md ${ theme === 'dark' ? 'bg-[#202427] border' : 'bg-gray-200 text-black' }`}
              readOnly
            />
          )}

          <div className="flex gap-2 mb-4 bg-[#1f3a4b] rounded-md overflow-hidden">
            <button
              disabled={asistencia?.estado === "Ausente"}
              className={`px-6 py-2 cursor-pointer text-sm font-semibold transition ${
                estado === "Presente"
                  ? `bg-black text-white ${
                      theme === "dark" ? "border border-gray-700" : ""
                    } `
                  : `text-gray-500`
              } ${
                asistencia?.estado === "Ausente"
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
              onClick={() => setEstado("Presente")}
            >
              Presente
            </button>
            <button
              disabled={asistencia?.estado === "Presente"}
              className={`px-6 py-2 cursor-pointer text-sm font-semibold transition ${
                estado === "Ausente"
                  ? `bg-black text-white ${
                      theme === "dark" ? "border border-gray-700" : ""
                    }  `
                  : `text-gray-500`
              } ${
                asistencia?.estado === "Presente"
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
              onClick={() => setEstado("Ausente")}
            >
              Ausente
            </button>
          </div>

          {estado === "Ausente" && (
            <div className="mb-4 w-80">
              <label className={`block mb-2 ${theme === 'dark' ? 'text-white' : 'text-black'}`}>Tipo de ausencia</label>
              <div className="flex flex-col gap-2 bg-[#1f3a4b] p-4 rounded-md">
                <label className="text-white flex items-center gap-2">
                  <input
                    type="radio"
                    name="tipoAusencia"
                    value="injustificada"
                    checked={tipoAusencia === "injustificada"}
                    disabled={!profesor || asistencia !== null || justificacionRegistrada}
                    onChange={() => {
                      setTipoAusencia("injustificada");
                      setMostrarModal(false);
                    }}
                  />
                  Injustificada
                </label>
                <label className="text-white flex items-center gap-2">
                  {/* <input
                    type="radio"
                    name="tipoAusencia"
                    value="justificada"
                    checked={tipoAusencia === "justificada"}
                    onChange={() => {
                      setTipoAusencia("justificada");
                      setMostrarModal(true); // Mostrar modal
                    }}
                  /> */}
                  <input
                    type="radio"
                    name="tipoAusencia"
                    value="justificada"
                    checked={tipoAusencia === "justificada"}
                    disabled={!profesor || asistencia !== null || justificacionRegistrada}
                    onChange={() => {
                      setTipoAusencia("justificada");
                      setJustificacion((prev) => ({
                        ...prev,
                        profesor: profesor?.value || "",
                        curso: curso || "",
                      }));
                      setMostrarModal(true);
                    }}
                  />
                  Justificada
                </label>
              </div>
{justificacionRegistrada && (
                <div className={`mt-4 p-3 rounded-md border border-l-4 ${theme === 'dark' ? 'bg-green-900/40 border-green-500 text-green-200' : 'bg-green-50 border-green-500 text-green-800'}`}>
                  <div className="flex items-start gap-2">
                    <span className="text-xl">✅</span>
                    <div>
                      <p className="font-bold text-sm">Justificación subida</p>
                      <p className="text-xs mt-1">
                        El archivo se guardó correctamente. Para finalizar, presiona el botón <span className="font-bold">"Registrar Ausencia."</span>
                      </p>
                    </div>
                  </div>
                </div>
              )}



               {/* {justificacionRegistrada && (
                <p className="text-green-500 mt-2 text-sm font-medium">
                  ✅ Justificación registrada
                </p>
              )}  */}
            </div>
          )}


          {estado === "Presente" || tipoAusencia === "injustificada" ? (
            <textarea
              placeholder="Observación (opcional)"
              value={observacion}
              onChange={(e) => setObservacion(e.target.value)}
              className="mb-6 w-80 h-20 p-3 rounded-md bg-[#1f3a4b] text-white"
            />
          ) : null}

          <div className="flex gap-2 mt-4">
            {estado === "Presente" && (
              <>
                <button
                  onClick={registrarHoraEntrada}
                  className="bg-[#1f8f4d] text-white px-6 py-2 rounded-md font-semibold hover:bg-green-700 transition cursor-pointer"
                >
                  Registrar Entrada
                </button>
                <button
                  onClick={registrarHoraSalida}
                  className="bg-[#b02a37] text-white px-6 py-2 rounded-md font-semibold hover:bg-red-700 transition cursor-pointer"
                >
                  Registrar Salida
                </button>
              </>
            )}

            {estado === "Ausente" && !asistencia && (
              <button
                onClick={registrarAusencia}
                className="bg-[#D4AF37] text-white px-6 py-2 rounded-md font-semibold hover:bg-yellow-600 transition cursor-pointer"
              >
                Registrar Ausencia
              </button>
            )}
          </div>

          {asistencia && (
            <div
              className={`mt-6 w-80   shadow-md rounded-lg p-4 border border-gray-200 text-black ${
                theme === "dark"
                  ? "bg-gray-800 text-white  border-gray-600"
                  : "bg-white text-black"
              }`}
            >
              <h2 className="text-lg font-semibold mb-2">
                Resumen de Asistencia
              </h2>
              {asistencia.estado === "Ausente" ? (
                <p className="text-[#b02a37] font-medium">Estado: Ausente</p>
              ) : (
                <>
                  <p className="text-[#1f8f4d] font-medium">Estado: Presente</p>
                  <p>
                    <span className="font-semibold">Entrada:</span>{" "}
                    {asistencia.horaEntrada || "No registrada"}
                  </p>
                  <p>
                    <span className="font-semibold">Salida:</span>{" "}
                    {asistencia.horaSalida || "No registrada"}
                  </p>
                </>
              )}
              {asistencia.observacion && (
                <p
                  className={`mt-2 text-sm ${
                    theme === "dark" ? "text-gray-300" : "text-gray-600"
                  }`}
                >
                  <span className="font-semibold">Observación:</span>{" "}
                  {asistencia.observacion}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {mostrarModal && (
        <div className={`fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50  `}>
          <div className={` rounded-lg p-6 w-[350px] shadow-lg ${theme === 'dark' ? "bg-black text-white border border-gray-700" : "bg-white"} `}>

<div className="flex justify-between items-center mb-6">
  <h2 className="text-xl   font-semibold ">Justificación</h2>
    <button
      onClick={() => { 
        setMostrarModal(false);
       setTipoAusencia("");
      }}
      
      className={`${theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-800 hover:text-black'} cursor-pointer text-2xl font-bold"
      aria-label="Cerrar modal`}
    >
      ×
    </button>
  </div>

            <label className="block text-sm font-medium mb-1">Profesor</label>
            <select
              className="w-full mb-4 p-2 border rounded bg-gray-100 text-gray-700"
              value={justificacion.profesor || ""}
              disabled
            >
              {profesores
                .filter((p) => p.idProfesor === justificacion.profesor)
                .map((p) => (
                  <option key={p.idProfesor} value={p.idProfesor}>
                    {p.nombre}
                  </option>
                ))}
            </select>

            <label className="block text-sm font-medium mb-1">Curso</label>
            <select
              className="w-full mb-4 p-2 border rounded bg-gray-100 text-gray-700"
              value={justificacion.curso || ""}
              disabled
            >
              <option>{justificacion.curso}</option>
            </select>

            <div className="flex justify-between gap-2 mb-4">
              <div className="w-1/2">
                <label className="block text-sm font-medium mb-1">
                  Fecha de inicio
                </label>
                <input
                  type="date"
                  className={`w-full p-2 border rounded  ${ theme === 'dark' ? 'dark-calendar  ' : 'cursor-pointer'} `}
                  onChange={(e) =>
                    setJustificacion({
                      ...justificacion,
                      fechaInicio: e.target.value,
                    })
                  }
                />
              </div>
              <div className="w-1/2">
                <label className="block text-sm font-medium mb-1">
                  Fecha final
                </label>
                <input
                  type="date"
                  className={`w-full p-2 border rounded   ${ theme === 'dark' ? 'dark-calendar  ' : 'cursor-pointer'}`}
                  onChange={(e) =>
                    setJustificacion({
                      ...justificacion,
                      fechaFin: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <label className="block text-sm font-medium mb-1">
              Tipo de ausencia
            </label>
            <select
              className={`w-full mb-4 p-2 border rounded ${ theme === 'dark'  ? 'bg-black' : '' }`}
              onChange={(e) =>
                setJustificacion({ ...justificacion, tipo: e.target.value })
              }
            >
              <option value="">Seleccione tipo</option>
              <option value="Enfermedad">Enfermedad</option>
              <option value="Personal">Personal</option>
              <option value="Otro">Otro</option>
            </select>

            <label className="block text-sm font-medium mb-1">
              Comprobante/documento
            </label>
            {/* esto va */}
            {/* <div className="mb-4 p-4 border border-dashed rounded text-center cursor-pointer text-blue-600 hover:text-blue-800">
              <input
                type="file"
                accept=".pdf,image/*"
                className="hidden"
                id="archivoInput"
                onChange={(e) =>
                  setJustificacion({
                    ...justificacion,
                    archivo: e.target.files[0],
                  })
                }
              />
              <label htmlFor="archivoInput" className="cursor-pointer">
                Subir archivo
              </label>
              <p className="text-xs text-gray-500">PDF o imagen hasta 5MB</p>
            </div> */}

<div className={`mb-4 p-4 border border-dashed rounded text-center ${justificacion.archivo ? 'border-green-500 bg-green-50/10' : 'cursor-pointer text-blue-600 hover:text-blue-800'}`}>
  <input
    type="file"
    accept=".pdf,image/*"
    className="hidden"
    id="archivoInput"
    onChange={(e) =>
      setJustificacion({
        ...justificacion,
        archivo: e.target.files[0],
      })
    }
  />
  
  {/* AQUI ESTA EL CAMBIO: Condicional para ver si hay archivo */}
  {justificacion.archivo ? (
    <div className="flex flex-col items-center">
      <p className="text-green-500 font-semibold text-sm">
        ✅ Archivo cargado:
      </p>
      <p className={`text-sm mt-1 truncate max-w-[200px] ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
        {justificacion.archivo.name}
      </p>
      <label 
        htmlFor="archivoInput" 
        className="text-xs text-blue-500 hover:underline cursor-pointer mt-2"
      >
        Cambiar archivo
      </label>
    </div>
  ) : (
    <>
      <label htmlFor="archivoInput" className="cursor-pointer block w-full h-full">
        Subir archivo
      </label>
      <p className="text-xs text-gray-500">PDF o imagen hasta 5MB</p>
    </>
  )}
</div>








            <label className="block text-sm font-medium mb-1">
              Observaciones
            </label>
            <textarea
              className="w-full mb-4 p-2 border rounded"
              rows="3"
              onChange={(e) =>
                setJustificacion({
                  ...justificacion,
                  observaciones: e.target.value,
                })
              }
            />

            <button
              onClick={registrarJustificacion}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 cursor-pointer"
            >
              Registrar Justificación
            </button>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default Asistencia;
