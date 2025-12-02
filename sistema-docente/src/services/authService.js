export const login = (correo, contrasena) => {
    const ADMIN = {
      correo: "admin@escuela.com",
      contrasena: "123456"
    };
    return correo === ADMIN.correo && contrasena === ADMIN.contrasena;
  };

  export const isAuthenticated = () => {
    return localStorage.getItem("auth") === "true";
  };
  
  export const logout = () => {
    localStorage.removeItem("auth");
  };