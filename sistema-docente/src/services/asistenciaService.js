import axios from 'axios';
const baseURL = "http://localhost:3001";


//Registrar asistencia
export const registrarAsistencia = (data) =>
  axios.post(`${baseURL}/asistencia`, data);

//Obtener asistencia
export const getAsistenciasPorProfesor = (idProfesor) =>
  axios.get(`${baseURL}/asistencia/${idProfesor}`);

//editar asistencia
// export const editarAsistencia = (idAsistencia, data) =>
//   axios.put(`${baseURL}/asistencia/${idAsistencia}`, data);



export const actualizarAsistencia = async (idAsistencia, data) => {
  return await axios.put(`${baseURL}/asistencia/${idAsistencia}`, data);
};
