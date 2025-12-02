import axios from 'axios';
const baseURL = "http://localhost:3001";

export const getProfesores = () => axios.get(`${baseURL}/profesor`);
// export const createProfesor = (data) => axios.post(`${baseURL}/create`, data);

export const createProfesor = (data) =>
  axios.post(`${baseURL}/create`, data, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

// export const updateProfesor = (data) => axios.put(`${baseURL}/update`, data);
export const updateProfesor = (formData) =>
  axios.put(`${baseURL}/update`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

// export const deleteProfesor = (id) => axios.delete(`${baseURL}/delete/${id}`);
export const desactivarProfesor = (id) => {
  return axios.put(`${baseURL}/profesor/desactivar/${id}`);
};

