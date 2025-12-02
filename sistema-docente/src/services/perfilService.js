
import axios from "axios";

const baseURL = "http://localhost:3001";

export const getPerfil = () => axios.get(`${baseURL}/perfil`);

export const updatePerfil = (data) =>
  axios.put(`${baseURL}/perfil`, data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
