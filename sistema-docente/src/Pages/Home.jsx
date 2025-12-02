import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import Card from "../components/Card";
import * as profesorService from "../services/profesorService";
import { useContext, useEffect, useState } from "react";
import ModalProfesor from "../components/ModalProfesor";
import { getCursos } from "../services/cursoService";
import Swal from "sweetalert2";
import { ThemeContext } from "../context/ThemeContext";
import { getPerfil } from "../services/perfilService";
import { FaClipboardList, FaChalkboardTeacher, FaChartBar, FaFileAlt, FaPlus } from "react-icons/fa";

import { HiOutlineDocumentText } from "react-icons/hi";


const Home = () => {
  const [totalProfesores, setTotalProfesores] = useState(0);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [nombre, setNombre] = useState("");
  const [dni, setDni] = useState("");
  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState("");
  const [cursos, setCursos] = useState([]);
  const [cursosDisponibles, setCursosDisponibles] = useState([]);
  const [turno, setTurno] = useState("");
  const [foto, setFoto] = useState(null);
  const [admin, setAdmin] = useState(null);

  const { theme } = useContext(ThemeContext);

  const colorAsistencia = theme === "dark" ? "#17a589" : "#a3e4d7";
  const colorProfesor = theme === "dark" ? "#2e86c1" : "#a9cce3";
  const colorReporte = theme === "dark" ? "#a93226" : "#e6b0aa";
  const colorJustificacion = theme === "dark" ? "#4C1D95" : "#E0BBE4";
  // const colorJustificacion = theme === "dark"
  // ? "bg-gradient-to-tr from-indigo-600 to-purple-500"
  // : "#E0BBE4";

  const limpiarCampos = () => {
    setNombre("");
    setDni("");
    setCorreo("");
    setTelefono("");
    setCursos([]);
    setTurno("");
  };

  const obtenerProfesores = async () => {
    try {
      const res = await profesorService.getProfesores();
      setTotalProfesores(res.data.length);
    } catch (err) {
      console.error("Error al cargar profesores:", err);
    }
  };

  const fetchCursos = async () => {
    try {
      const cursos = await getCursos();
      setCursosDisponibles(cursos.data);
    } catch (error) {
      console.error("Error al cargar cursos:", error);
    }
  };

  useEffect(() => {
    obtenerProfesores();
    fetchCursos();
  }, []);

  useEffect(() => {
    getPerfil().then((res) => {
      setAdmin(res.data);
    });
  }, []);

  const handleGuardar = async (e) => {
    e.preventDefault();
    if (!nombre || !dni || !correo || !telefono || cursos.length === 0) {
      Swal.fire("Completa todos los campos", "", "warning");
      return;
    }

    try {
      await profesorService.createProfesor({
        nombre,
        dni,
        correo,
        telefono,
        cursos,
        turno,
        foto,
      });
      await obtenerProfesores();
      limpiarCampos();
      setMostrarModal(false);
      Swal.fire("Profesor guardado con éxito", "", "success");
    } catch (error) {
      console.error("Error al guardar profesor:", error);
      Swal.fire("Error al guardar profesor", "", "error");
    }
  };

  return (
    <div
      className={`flex h-screen w-screen overflow-hidden transition-colors duration-300 ${
        theme === "dark" ? "bg-[#202427] text-white" : "bg-white text-black"
      }`}
    >
      <Sidebar />
      <div className="flex-1 flex flex-col  overflow-hidden">
        <Header />

        <div className="flex-1 overflow-y-auto">
          <div className="px-6 pt-6">
            <h2
              className={`typewriter text-2xl font-semibold ${
                theme === "dark" ? " text-white" : " text-black"
              }`}
            >
              Bienvenido/a, {admin?.nombre || "Admin"}
            </h2>
            <p
              className={`text-lg ${
                theme === "dark" ? " text-white" : " text-black"
              } mt-1`}
            >
              Gestioná las asistencias y reportes docentes de forma sencilla.
            </p>
          </div>

          <div className="p-4"></div>
          <main className="p-6 flex flex-wrap gap-6 ">
            <Card
              title="Lista de asistencia"
              description="Modulo"
              color={colorAsistencia}
              to="/asistencia"
              Icon={FaClipboardList}
            />

            <Card
              title="Profesores"
              description={`Total: ${totalProfesores}`}
              color={colorProfesor}
              to="/profesor"
                Icon={FaChalkboardTeacher}
              action={
                <div
                  className="flex items-center gap-1"
                  onClick={(e) => {
                    e.preventDefault(); 
                    limpiarCampos();
                    setMostrarModal(true);
                  }}
                >
                  Agregar <FaPlus />
                </div>
              }
            />

            <Card
              title="Reportes de asistencia"
              description="Modulo"
              color={colorReporte}
              to="/reporte"
              Icon={FaFileAlt}
            />

            <Card
              title="Historial de Justificaciones"
              description="Modulo"
              color={colorJustificacion}
              to="/justificacion"
               Icon={HiOutlineDocumentText}
            />
          </main>
        </div>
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
        setNombre={setNombre}
        setDni={setDni}
        setCorreo={setCorreo}
        setTelefono={setTelefono}
        setCurso={setCursos}
        setTurno={setTurno}
        setFoto={setFoto}
        cursosDisponibles={cursosDisponibles}
        handleGuardar={handleGuardar}
        limpiarCampos={limpiarCampos}
      />
    </div>
  );
};

export default Home;
