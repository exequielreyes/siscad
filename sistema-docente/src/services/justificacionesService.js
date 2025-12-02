import axios from "axios";

const baseURL = "http://localhost:3001";

export const getJustificaciones = () => axios.get(`${baseURL}/justificaciones`);


export const actualizarEstadoJustificacion = (id, estado) =>
  axios.put(`${baseURL}/justificaciones/${id}/estado`, { estado });
