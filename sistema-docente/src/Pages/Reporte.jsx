import React, {
  useState,
  useEffect,
  useCallback,
  useContext,
  useRef,
} from "react";
import Select from "react-select";
import * as profesorService from "../services/profesorService";
import * as asistenciaService from "../services/asistenciaService";
import * as reporteService from "../services/reporteService";
import Layout from "../components/Layout";
import { jsPDF } from "jspdf";
import _autoTable from "jspdf-autotable";
import Swal from "sweetalert2";
import {
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  isWithinInterval,
} from "date-fns";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { FaFilePdf } from "react-icons/fa";

import html2canvas from "html2canvas";

import { ThemeContext } from "../context/ThemeContext";
// autoTable(jsPDF);

//este es el que va(utilizo el otro porque no es un mes de asistencia)
// Función para filtrar las asistencias por semana o mes
// const filtrarAsistencias = (asistencias, vista) => {
//   const fechaHoy = new Date();
//   let inicioRango, finRango;

//   if (vista === "Semanal") {
//     inicioRango = startOfWeek(fechaHoy, { weekStartsOn: 1 });
//     finRango = endOfWeek(fechaHoy, { weekStartsOn: 1 });
//   } else if (vista === "Mensual") {
//     inicioRango = startOfMonth(fechaHoy);
//     finRango = endOfMonth(fechaHoy);
//   }

//   return asistencias.filter((asistencia) => {
//     const fechaAsistencia = new Date(asistencia.fecha);
//     return isWithinInterval(fechaAsistencia, { start: inicioRango, end: finRango });
//   });
// };

// esto va
const filtrarAsistencias = (asistencias, vista) => {
  const fechaHoy = new Date();
  let inicioRango, finRango;

  if (vista === "Semanal") {
    inicioRango = startOfWeek(fechaHoy, { weekStartsOn: 1 });
    finRango = endOfWeek(fechaHoy, { weekStartsOn: 1 });
  } else if (vista === "Mensual") {
    inicioRango = startOfMonth(fechaHoy);
    finRango = endOfMonth(fechaHoy);
  } else {
    return asistencias;
  }

  // Filtra por rango de fechas
  const asistenciasEnRango = asistencias.filter((asistencia) => {
    const fechaAsistencia = new Date(asistencia.fecha);
    return isWithinInterval(fechaAsistencia, {
      start: inicioRango,
      end: finRango,
    });
  });

  
  if (vista === "Semanal") {
    return asistenciasEnRango.slice(0, 4);
  } else if (vista === "Mensual") {
    return asistenciasEnRango.slice(0, 6);
  }

  return asistenciasEnRango;
};

// const filtrarAsistencias = (asistencias, vista, turnoFiltro, cursoFiltro) => {
//   const fechaHoy = new Date();
//   let inicioRango, finRango;

//   if (vista === "Semanal") {
//     inicioRango = startOfWeek(fechaHoy, { weekStartsOn: 1 });
//     finRango = endOfWeek(fechaHoy, { weekStartsOn: 1 });
//   } else if (vista === "Mensual") {
//     inicioRango = startOfMonth(fechaHoy);
//     finRango = endOfMonth(fechaHoy);
//   }

//   let filtradas = asistencias;

//   if (vista !== "Todo") {
//     filtradas = filtradas.filter((asistencia) => {
//       const fecha = new Date(asistencia.fecha);
//       return isWithinInterval(fecha, { start: inicioRango, end: finRango });
//     });
//   }

//   if (turnoFiltro) {
//     filtradas = filtradas.filter(
//       (a) => a.turno?.toLowerCase() === turnoFiltro.toLowerCase()
//     );
//   }

//   if (cursoFiltro) {
//     filtradas = filtradas.filter((a) =>
//       a.curso?.toLowerCase().includes(cursoFiltro.toLowerCase())
//     );
//   }

//   return filtradas;
// };

const Reporte = () => {
  const [profesores, setProfesores] = useState([]);
  const [profesorSeleccionado, setProfesorSeleccionado] = useState(null);
  const [asistencias, setAsistencias] = useState([]);
  const [vista, setVista] = useState("Todo");
  const [turnoFiltro, setTurnoFiltro] = useState("");
  const [todosLosProfesores, setTodosLosProfesores] = useState([]);
  const [modoVisualizacion, setModoVisualizacion] = useState("tabla"); 

  const graficoRef = useRef();

  const { theme } = useContext(ThemeContext);

  const cargarAsistencias = useCallback(
    async (idProfesor) => {
      try {
        const res = await asistenciaService.getAsistenciasPorProfesor(
          idProfesor
        );
        const asistenciasFiltradas = filtrarAsistencias(res.data, vista);
        setAsistencias(asistenciasFiltradas);
      } catch (error) {
        console.error("Error al cargar asistencias:", error);
      }
    },
    [vista]
  );

  useEffect(() => {
    const cargarProfesores = async () => {
      try {
        const res = await profesorService.getProfesores();
        setTodosLosProfesores(res.data);
        const opciones = res.data.map((prof) => ({
          value: prof.idProfesor,
          label: prof.nombre,
          turno: prof.turno,
          dni: prof.dni,
        }));
        setProfesores(opciones);
      } catch (error) {
        console.error("Error al cargar profesores:", error);
      }
    };

    cargarProfesores();
  }, []);

  // const cargarAsistencias = async (idProfesor) => {
  //   try {
  //     const res = await asistenciaService.getAsistenciasPorProfesor(idProfesor);
  //     setAsistencias(res.data);
  //   } catch (error) {
  //     console.error("Error al cargar asistencias:", error);
  //   }
  // };

  useEffect(() => {
    const filtrados = todosLosProfesores
      .filter((prof) =>
        turnoFiltro
          ? prof.turno?.toLowerCase() === turnoFiltro.toLowerCase()
          : true
      )
      .map((prof) => ({
        value: prof.idProfesor,
        label: prof.nombre,
        turno: prof.turno,
        dni: prof.dni,
      }));

    setProfesores(filtrados);
  }, [turnoFiltro, todosLosProfesores]);

  useEffect(() => {
    if (profesorSeleccionado) {
      cargarAsistencias(profesorSeleccionado.value);
    } else {
      setAsistencias([]);
    }
  }, [profesorSeleccionado, vista, cargarAsistencias]);

  const handleProfesorChange = (opcion) => {
    setProfesorSeleccionado(opcion);
    if (opcion) {
      cargarAsistencias(opcion.value);
    } else {
      setAsistencias([]);
    }
  };

  const calcularDatosGrafico = () => {
    const presentes = asistencias.filter((a) => a.estado === "Presente").length;
    const ausentes = asistencias.filter((a) => a.estado === "Ausente").length;
    return [
      { name: "Presente", value: presentes },
      { name: "Ausente", value: ausentes },
    ];
  };

  const colores = {
    Presente: "#1f8f4d",
    Ausente: "#b02a37",
  };

  const calcularDetalleAusencias = () => {
    let justificadas = 0;
    let injustificadas = 0;

    asistencias.forEach((a) => {
      if (a.estado === "Ausente") {
        if (a.observacion?.toLowerCase().startsWith("justificada")) {
          justificadas++;
        } else {
          injustificadas++;
        }
      }
    });

    return { justificadas, injustificadas };
  };

  

  const obtenerBase64 = (url) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "Anonymous";
      img.src = url;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);
        const dataURL = canvas.toDataURL("image/png");
        resolve(dataURL);
      };
      img.onerror = (err) => reject(err);
    });
  };

  const descargarPDF = async () => {
    try {
      if (!profesorSeleccionado) {
        return Swal.fire({
          icon: "warning",
          title: "Selecciona un profesor",
          text: "Debes seleccionar un profesor para generar el PDF.",
        });
      }

      
      const logoEscuela = await obtenerBase64("/LOGO.jpg");
      const logoRioja = await obtenerBase64("/logorioja.png");
      const logoSyscad = await obtenerBase64("/logoopa.png");

      const doc = new jsPDF("p", "mm", "a4");
      const nombreProfesor = profesorSeleccionado.label;

      
      doc.addImage(logoEscuela, "PNG", 10, 10, 30, 30);  
      doc.addImage(logoRioja, "PNG", 170, 10, 40, 30); 

      
      doc.setFontSize(18);
      doc.text("Reporte de Asistencias", 105, 25, { align: "center" });

      doc.setFontSize(10);
      doc.text("Emitido por el Área de Administración", 105, 32, {
        align: "center",
      });

      
      doc.setFontSize(12);
      doc.text(`Docente: ${nombreProfesor}`, 20, 45);

      const dniProfesor = profesorSeleccionado.dni || "No registrado";
      doc.text(`DNI: ${dniProfesor}`, 20, 51);

      if (vista === "Semanal" || vista === "Mensual") {
        doc.text(`Tipo de Reporte: ${vista}`, 20, 52);
      }

      const startY = vista === "Semanal" || vista === "Mensual" ? 60 : 55;

      
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

    
      doc.addImage(
        logoSyscad,
        "PNG",
        (pageWidth - 80) / 2, 
        (pageHeight - 80) / 2, 
        80,
        80
      );

      if (modoVisualizacion === "tabla") {
        // Generamos la tabla
        const encabezados = [
          [
            "Fecha",
            "Hora de Entrada",
            "Hora de Salida",
            "Observación",
            "Estado",
            "Curso",
          ],
        ];
        const datos = asistencias.map((a) => [
          a.fecha ? new Date(a.fecha).toLocaleDateString() : "-",
          a.horaEntrada || "-",
          a.horaSalida || "-",
          a.observacion || "-",
          a.estado || "-",
          a.curso || "-",
        ]);

        doc.autoTable({
          head: encabezados,
          body: datos,
          startY,
          styles: { fontSize: 10, cellPadding: 3 },
          headStyles: {
            fillColor: [41, 128, 185],
            textColor: 255,
            halign: "center",
            fontStyle: "bold",
          },
          bodyStyles: {
            halign: "center",
            textColor: 0,
          },
          margin: { left: 10, right: 10 },
          didParseCell: function (data) {
           
            if (data.section === "body" && data.column.index === 4) {
              const estado = data.cell.raw.toLowerCase();
              if (estado === "presente") {
                data.cell.styles.textColor = [0, 150, 0]; 
              } else if (estado === "ausente") {
                data.cell.styles.textColor = [200, 0, 0];
              } else {
                data.cell.styles.textColor = 0; 
              }
            }
          },
          didDrawPage: () => {
            const pageWidth = doc.internal.pageSize.getWidth();
            const pageHeight = doc.internal.pageSize.getHeight();

            doc.addImage(
              logoSyscad,
              "PNG",
              (pageWidth - 80) / 2, 
              (pageHeight - 80) / 2, 
              80,
              80
            );
          },
        });
      } else {
        // Capturar gráfico desde el DOM
        const graficoElement = graficoRef.current;
        graficoElement.classList.add("force-compatible-colors");
        const canvas = await html2canvas(graficoElement);
        graficoElement.classList.remove("force-compatible-colors");
        const graficoImg = canvas.toDataURL("image/png");

      
        doc.addImage(graficoImg, "PNG", 20, startY, 170, 130);

        const { justificadas, injustificadas } = calcularDetalleAusencias();
        doc.setFontSize(11);
        doc.setTextColor(200, 0, 0);
        doc.text(`Ausentes Justificados: ${justificadas}`, 20, startY + 140);
        doc.text(
          `Ausentes Injustificados: ${injustificadas}`,
          20,
          startY + 148
        );
      }


      const margenDerecho = 20;
      const margenAbajo = 22; 
      const largoLinea = 60;  
      
     
      const xInicioLinea = pageWidth - margenDerecho - largoLinea;
      const xFinLinea = pageWidth - margenDerecho;
      const yPosicion = pageHeight - margenAbajo;

      
      doc.setDrawColor(0); 
      doc.setLineWidth(0.5); 
      doc.setLineDash([1, 1], 0); 

      
      doc.line(xInicioLinea, yPosicion, xFinLinea, yPosicion);

      
      doc.setLineDash([]); 

    
      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);
      doc.text(
        "Firma de autoridad superior", 
        xInicioLinea + (largoLinea / 2), 
        yPosicion + 5, 
        { align: "center" }
      );






      // Guardar y registrar
      doc.save(`Reporte_${nombreProfesor}.pdf`);

      await reporteService.registrarReporte({
        idProfesor: profesorSeleccionado.value,
      });

      Swal.fire({
        icon: "success",
        title: "PDF Generado",
        text: `El reporte para ${nombreProfesor} se descargó correctamente.`,
      });
    } catch (error) {
      console.error("Error al generar o descargar el PDF:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Ocurrió un error al intentar descargar el PDF.",
      });
    }
  };

  return (
    <Layout>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Reportes de asistencia</h1>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() =>
                setModoVisualizacion((prev) =>
                  prev === "tabla" ? "grafico" : "tabla"
                )
              }
              className="px-4 py-2 text-sm bg-[#1f3a4b] text-white rounded hover:bg-[#1f3a4bec] cursor-pointer"
            >
              Ver como {modoVisualizacion === "tabla" ? "Gráfico" : "Tabla"}
            </button>

            <div className="flex gap-2  bg-[#1f3a4b] rounded-md overflow-hidden">
              {["Todo", "Semanal", "Mensual"].map((tipo) => (
                <button
                  key={tipo}
                  className={`px-4 py-2 text-sm font-semibold cursor-pointer ${
                    vista === tipo
                      ? ` bg-black text-white ${
                        theme === "dark" ? "border border-gray-700  " : ""
                      }`
                    : `text-gray-500`
                  }`}
                  onClick={() => setVista(tipo)}
                >
                  {tipo}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-4 ">
            <select
              value={turnoFiltro}
              onChange={(e) => setTurnoFiltro(e.target.value)}
              className={`p-2 border rounded text-sm  cursor-pointer ${ theme === 'dark' ? 'bg-[#202427]' : ' border-gray-400'} `}
            >
              <option value="">Todos los turnos</option>
              <option value="mañana">Mañana</option>
              <option value="tarde">Tarde</option>
            </select>

            {/* <input
              type="text"
              value={cursoFiltro}
              onChange={(e) => setCursoFiltro(e.target.value)}
              placeholder="Filtrar por curso"
              className="p-2 border rounded text-sm"
            /> */}

            <Select
              options={profesores}
              value={profesorSeleccionado}
              onChange={handleProfesorChange}
              placeholder="Selecciona un profesor"
              className={`w-74   text-black `}
              isClearable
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
            <button
              onClick={descargarPDF}
              className="px-4 py-2 bg-[#b02a37]  text-white rounded hover:bg-red-600 cursor-pointer text-xl"
            >
               <FaFilePdf />
            </button>
          </div>
        </div>

        {/* <p className="mb-4 text-lg font-medium text-gray-800">
          Vista seleccionada: <span className="font-bold">{vista}</span>
        </p> */}

        {/* aqui va lo del doc */}
        {modoVisualizacion === "tabla" ? (
          <table className="w-full table-auto border-collapse ">
            <thead className="bg-[#1E323F] text-white ">
              <tr>
                <th className="p-2 ">Fecha</th>
                <th className="p-2">Hora de entrada</th>
                <th className=" p-2">Hora de salida</th>
                <th className=" p-2">Observación</th>
                <th className=" p-2">Estado</th>
                <th className=" p-2">Curso</th>
              </tr>
            </thead>
            <tbody className={` ${
      theme === "dark" ? "text-gray-200" : "text-gray-700"
    }`} >
              {asistencias.length > 0 ? (
                asistencias.map((asistencia) => (
                  <tr key={asistencia.idAsistencia} className={`border-b transition-colors ${
            theme === "dark"
              ? "border-gray-700 hover:bg-gray-700"
              : "border-gray-200 hover:bg-gray-300"
          }`}>
                    <td className=" p-2 text-center">
                      {asistencia.fecha
                        ? new Date(asistencia.fecha).toLocaleDateString()
                        : "-"}
                    </td>
                    <td className=" p-2 text-center">
                      {asistencia.horaEntrada || "-"}
                    </td>
                    <td className=" p-2 text-center">
                      {asistencia.horaSalida || "-"}
                    </td>
                    <td className=" p-2 text-center">
                      {asistencia.observacion?.startsWith("Justificada") ? (
                        <button
                          className="hover:underline cursor-pointer"
                          onClick={() =>
                            (window.location.href = `/justificacion?idProfesor=${profesorSeleccionado.value}&fecha=${asistencia.fecha}`)
                          }
                        >
                          {asistencia.observacion}
                        </button>
                      ) : (
                        asistencia.observacion || "-"
                      )}
                    </td>
                    <td
                      className={`p-2 text-center ${
                        asistencia.estado === "Presente"
                          ? "text-[#1f8f4d]"
                          : "text-[#b02a37]"
                      }`}
                    >
                      {asistencia.estado}
                    </td>
                    <td className="p-2 text-center">
                      {asistencia.curso || "-"}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="p-2 text-center" colSpan="6">
                    No hay asistencias para mostrar
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        ) : (
          <div
            ref={graficoRef}
            className="h-[500px] w-full md:w-[700px] mx-auto"
          >
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={calcularDatosGrafico()}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={180}
                  label
                >
                  {calcularDatosGrafico().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={colores[entry.name]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
            {(() => {
              const { justificadas, injustificadas } =
                calcularDetalleAusencias();
              return (
                <div className="mt-6 text-center">
                  <p className="text-md">
                    <span className="font-semibold text-[#b02a37]">
                      Ausente
                    </span>
                  </p>
                  <p className="text-sm mt-1">
                    <span className="text-[#b02a37] font-medium">
                      Justificados:
                    </span>{" "}
                    {justificadas}
                  </p>
                  <p className="text-sm">
                    <span className="text-[#b02a37] font-medium">
                      Injustificados:
                    </span>{" "}
                    {injustificadas}
                  </p>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Reporte;
