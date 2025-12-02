import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../services/authService";
import Swal from "sweetalert2";

function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    const valido = login(correo, password);
    if (valido) {
      localStorage.setItem("auth", "true");
      navigate("/home");
    } else {
      Swal.fire({
        icon: "error",
        title: "Acceso denegado",
        text: "Correo o contraseña incorrectos",
      });
    }
  };

  return (
    <div className="flex flex-col md:flex-row  h-screen ">
      <div className=" w-full md:w-1/2 bg-[#202427] flex flex-col justify-center items-center text-white px-8 py-12  relative overflow-hidden ">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-[#1C1F26] via-[#2C313C] to-[#1C1F26] opacity-60 z-0" />
        <div className="relative z-10 w-full max-w-md">
          <div className="flex justify-center ">
            <img
              src="/LogoSisClaro.png"
              alt="Logo"
              className="w-[100px] h-[150px] md:w-[300px] md:h-[350px] object-contain mt-[-100px] "
            />
          </div>

          <h1 className="text-3xl md:text-4xl font-semibold text-center mb-6">
            Bienvenido
          </h1>
          <p className="text-center text-gray-300 mb-8">
            Ingresa tus credenciales para continuar
          </p>

          <form
            className="flex flex-col  space-y-6 "
            onSubmit={handleLogin}
          >
            <div>
            <label className="block text-sm text-gray-400 mb-1">Correo electrónico</label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="ejemplo@correo.com"
              className="w-full p-3 rounded-md bg-[#2C313C] border border-gray-600 placeholder-gray-400 text-white focus:outline-none focus:ring-2 focus:ring-[#3498DB]"
            />
          </div>
             <div>
            <label className="block text-sm text-gray-400 mb-1">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full p-3 rounded-md bg-[#2C313C] border border-gray-600 placeholder-gray-400 text-white focus:outline-none focus:ring-2 focus:ring-[#3498DB]"
            />
          </div>
            <button
              type="submit"
              className="w-full bg-[#3498DB] hover:bg-[#2980B9] transition duration-200 text-white font-semibold py-3 rounded-md shadow-md cursor-pointer"
            >
              Iniciar sesión
            </button>
          </form>
        </div>
      </div>

      <div className="w-full md:w-1/2 bg-white flex flex-col justify-center items-center text-center px-8 py-12 ">
        <img src="/login1.jpg" alt="inicio" className="w-8/12 sm:w-6/12 " />
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-4">
          Gestiona la asistencia docente de <br /> forma eficiente
        </h2>
        <p className="text-gray-600 text-lg sm:text-xl font-medium">
          ¡Inicia sesión para empezar!
        </p>
      </div>
    </div>
  );
}

export default Login;
