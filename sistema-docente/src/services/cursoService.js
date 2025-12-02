
import axios from "axios";

const baseURL = "http://localhost:3001";

export const getCursos = () => axios.get(`${baseURL}/curso`);