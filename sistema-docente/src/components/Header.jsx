import React, { useState, useRef, useEffect, useContext } from "react";
import { FaUserCircle, FaSignOutAlt } from "react-icons/fa";
import { FiMoon, FiSun } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { logout } from "../services/authService";
import { ThemeContext } from "../context/ThemeContext";
import { getPerfil } from "../services/perfilService";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const [admin, setAdmin] = useState(null);

  const { theme, setTheme } = useContext(ThemeContext);

  const handleChangeTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

// este va

  // useEffect(() => {
  //   getPerfil().then((res) => {
  //     setAdmin(res.data);
  //   });
  // }, []);

useEffect(() => {
    // 1. Definimos la función de carga
    const cargarDatosAdmin = () => {
      getPerfil().then((res) => {
        setAdmin(res.data);
      });
    };

    // 2. Cargamos los datos apenas se monta el componente (como hacías antes)
    cargarDatosAdmin();

    // 3. Nos ponemos a escuchar el evento "perfilActualizado"
    window.addEventListener("perfilActualizado", cargarDatosAdmin);

    // 4. IMPORTANTE: Limpiar el evento cuando el componente se desmonte
    return () => {
      window.removeEventListener("perfilActualizado", cargarDatosAdmin);
    };
  }, []);


  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  // const toggleDarkMode = () => {
  //   setDarkMode(!darkMode);
  //   document.documentElement.classList.toggle("dark");
  // };

  // Cerrar menú al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      className={` ${
        theme === "dark" ? "bg-[#161819] text-white" : "bg-[#f7f7f7] "
      }   h-16 flex items-center justify-end px-6 shadow-md relative`}
    >
      <div className="flex items-center gap-4">
        <div className="relative" ref={menuRef}>
          {/* <button
            onClick={toggleMenu}
            className="flex items-center gap-2 cursor-pointer"
          >
            <span className="text-xl">Admin</span>
            <FaUserCircle size={30} />
          </button> */}
          <button
            onClick={toggleMenu}
            className="flex items-center gap-2 cursor-pointer"
          >
            <span className="text-xl">Admin</span>
            {admin?.foto ? (
              <img
                src={`http://localhost:3001/uploads/${admin.foto}`}
                alt="Foto de perfil"
                className="w-8 h-8 rounded-full object-cover border"
              />
            ) : (
              <FaUserCircle size={30} />
            )}
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 bg-white text-black rounded shadow-lg py-2 w-40 z-10 dark:bg-gray-800 dark:text-white">
              <button
                onClick={() => navigate("/perfil")}
                className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer"
              >
                Perfil
              </button>

              <button
                onClick={handleChangeTheme}
                className="flex w-full items-center gap-2  px-4 py-2 rounded cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                {theme === "dark" ? <FiSun size={20} /> : <FiMoon size={20} />}
                {theme === "dark" ? "Modo claro" : "Modo oscuro"}
              </button>
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer flex items-center gap-2"
              >
                <FaSignOutAlt className="text-lg" />
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;
