import axios from "axios";

const baseURL = "http://localhost:3001";

export const registrarReporte = (data) => axios.post(`${baseURL}/reporte`, data);
