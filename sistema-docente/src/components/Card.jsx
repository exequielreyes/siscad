import { Link } from "react-router-dom";
import { ThemeContext } from "../context/ThemeContext";
import { useContext } from "react";

const Card = ({ title, description, color, action, to, onClick, Icon }) => {
  const { theme } = useContext(ThemeContext);

  return (
    <Link to={to}>
      <div
        onClick={onClick}
        className={`flex items-center gap-4 p-4 rounded shadow-md cursor-pointer transition-transform hover:scale-105 
          ${theme === "dark" ? "text-gray-300 border border-gray-700 shadow-md" : "text-black"} w-[339px] h-[130px]`}
        style={{ backgroundColor: theme === "dark" ? undefined : "#fff" }}
      >
        
        <div
          className="flex items-center justify-center rounded-md"
          style={{
            backgroundColor: color,
            width: "80px",
            height: "80px",
          }}
        >
          {Icon && <Icon className="text-white text-4xl" />}
        </div>

      
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-sm font-bold">{description}</p>
          {action && (
            <div className="mt-2 bg-black/30 px-3 py-1 rounded hover:bg-black/50 flex items-center justify-center gap-1 text-white w-max">
              {action}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
};

export default Card;

