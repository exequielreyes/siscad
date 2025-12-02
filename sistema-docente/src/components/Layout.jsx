
import Sidebar from "./Sidebar";
import Header from "./Header";
import { useContext } from "react";
import { ThemeContext } from "../context/ThemeContext";

const Layout = ({ children }) => {

  const { theme } = useContext(ThemeContext);
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main 
        className={` flex-1 overflow-y-auto  px-6 pt-10 ${theme === "dark" ? "bg-[#202427] text-white" : "bg-white text-black"}`}>
          {children}

        </main>
      </div>
    </div>
  );
};

export default Layout;
