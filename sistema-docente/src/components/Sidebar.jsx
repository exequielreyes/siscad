import { useState, useContext } from "react";
import {
  FaClipboardList,
  FaChalkboardTeacher,
  FaFileAlt,
} from "react-icons/fa";
import { TiHome } from "react-icons/ti";
import { Link, useLocation } from "react-router-dom";
import { IoChevronBack, IoChevronForward } from "react-icons/io5";
import { HiOutlineDocumentText } from "react-icons/hi";
import { LuPanelLeft, LuPanelRight } from "react-icons/lu";

import { ThemeContext } from "../context/ThemeContext";

const Sidebar = () => {
  const location = useLocation();
  const iconClass = "w-[30px] h-[30px]";
  const { theme } = useContext(ThemeContext);

  // Lee el estado guardado desde localStorage al cargar
  const [isOpen, setIsOpen] = useState(
    () => localStorage.getItem("sidebarOpen") === "true"
  );

  const toggleSidebar = () => {
    const newState = !isOpen;
    setIsOpen(newState);
    localStorage.setItem("sidebarOpen", newState);
  };

  const menuItems = [
    { to: "/home", icon: <TiHome className={iconClass} />, label: "Inicio" },
    {
      to: "/asistencia",
      icon: <FaClipboardList className={iconClass} />,
      label: "Asistencia",
    },
    {
      to: "/profesor",
      icon: <FaChalkboardTeacher className={iconClass} />,
      label: "Profesores",
    },
    {
      to: "/reporte",
      icon: <FaFileAlt className={iconClass} />,
      label: "Reportes",
    },
    {
      to: "/justificacion",
      icon: <HiOutlineDocumentText className={iconClass} />,
      label: "Justificación",
    },
  ];

  return (
    <div
  className={`h-screen flex flex-col shadow-md z-20 transition-[width] duration-300 ease-in-out
    ${
      theme === "dark"
        ? "bg-[#161819] text-white shadow-[4px_0_10px_-2px_rgba(0,0,0,0.3)]"
        : "bg-[#f7f7f7] shadow-[4px_0_10px_-2px_rgba(0,0,0,0.2)]"
    }`}
  style={{ width: isOpen ? "256px" : "64px" }} 
>
      {/* Botón toggle siempre arriba */}
      <div className="flex justify-end p-2">
        <div
          onClick={toggleSidebar}
          className={`text-lg   p-1 rounded  cursor-pointer ${
            theme === "dark"
              ? "text-white hover:bg-[#3a3a3a]"
              : "text-black hover:bg-[#b8b8b8ee] "
          }`}
        >
          {isOpen ? <LuPanelLeft /> : <LuPanelRight />}
        </div>
      </div>

      {/* Logo */}
      {isOpen && (
        <div className="text-center mb-4">
          <Link to="/home">
            <img
              src={theme === "dark" ? "/LogoSisClaro.png" : "/SisCADLogoClaro.png"}
              alt="Logo"
              className="w-[150px] h-[159px] mx-auto mb-4"
            />
          </Link>
          <hr
            className={`w-56 mx-auto ${
              theme === "dark" ? "border-gray-700" : "border-gray-300"
            }`}
          />
        </div>
      )}

      <div className="flex-1 flex flex-col justify-start">
        <nav className={`flex flex-col gap-2 mt-6`}>
          {isOpen && (
            <p
              className={`${
                theme === "dark" ? "text-gray-400" : "text-gray-600"
              } text-xl px-4 mb-2`}
            >
              Acceso rápido
            </p>
          )}

          {menuItems.map((item, index) => {
            const isActive = location.pathname === item.to;
            const activeStyle = isActive
              ? theme === "dark"
                ? "bg-[#1a2b3cce] border-l-4 border-[#3498DB]"
                : "bg-[#dee4eb] border-l-4 border-[#3498DB]"
              : theme === "dark"
              ? "hover:bg-[#1a2b3cce]"
              : "hover:bg-[#dee4eb]";

            return (
              <Link
                key={index}
                to={item.to}
                className={` group flex items-center gap-3 px-4 py-2 transition-colors duration-200 ${activeStyle}`}
              >
               <div className="text-xl transform transition-all duration-300 group-hover:scale-110 group-hover:translate-x-1">
        {item.icon}
      </div>
               {isOpen && (
        <span
          className="text-md relative transition-all duration-300
          group-hover:translate-x-1 group-hover:opacity-90"
        >
          {item.label}
        </span>
      )}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default Sidebar;
