import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Profesor from "./Pages/Profesor";
import Asistencia from "./Pages/Asistencia";
import Login from "./Pages/Login";
import Home from "./Pages/Home";
import PrivateRoute from "./components/PrivateRoute";
import Reporte from "./Pages/Reporte";
import Justificacion from "./Pages/Justificacion";
import Perfil from "./Pages/Perfil";

function App() {
  return (
    // <div className="font-sans">

    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route
          path="/home"
          element={
            <PrivateRoute>
              <Home />
            </PrivateRoute>
          }
        />
        <Route
          path="/profesor"
          element={
            <PrivateRoute>
              <Profesor />
            </PrivateRoute>
          }
        />
        <Route
          path="/asistencia"
          element={
            <PrivateRoute>
              <Asistencia />
            </PrivateRoute>
          }
        />
        <Route
          path="/reporte"
          element={
            <PrivateRoute>
              <Reporte />
            </PrivateRoute>
          }
        />
        <Route
          path="/justificacion"
          element={
            <PrivateRoute>
              <Justificacion />
            </PrivateRoute>
          }
        />

        <Route
          path="/perfil"
          element={
            <PrivateRoute>
              <Perfil />
            </PrivateRoute>
          }
        />
      </Routes>
    </Router>
    // </div>
  );
}

export default App;
