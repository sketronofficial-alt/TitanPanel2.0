import axios from 'axios';

// Замените на IP адрес вашего компьютера в локальной сети
const API_BASE_URL = 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Получить все доступные задания
export const getAvailableTasks = async () => {
  try {
    const response = await api.get('/tasks?status=available');
    return response.data;
  } catch (error) {
    console.error('Ошибка получения заданий:', error);
    throw error;
  }
};

// Взять задание
export const takeTask = async (taskId, workerName) => {
  try {
    const response = await api.post(`/api/tasks/${taskId}/take`, {
      worker_name: workerName,
    });
    return response.data;
  } catch (error) {
    console.error('Ошибка взятия задания:', error);
    throw error;
  }
};

// Получить мои задания
export const getMyTasks = async (workerName) => {
  try {
    const response = await api.get(`/tasks?worker=${encodeURIComponent(workerName)}&status=assigned`);
    return response.data;
  } catch (error) {
    console.error('Ошибка получения моих заданий:', error);
    throw error;
  }
};

// Завершить задание
export const completeTask = async (taskId, workerName) => {
  try {
    const response = await api.post(`/api/tasks/${taskId}/complete`, {
      worker_name: workerName,
    });
    return response.data;
  } catch (error) {
    console.error('Ошибка завершения задания:', error);
    throw error;
  }
};

// Проверить работника
export const checkWorker = async (workerName) => {
  try {
    const response = await api.get('/api/workers');
    const workers = response.data;
    return workers.includes(workerName);
  } catch (error) {
    console.error('Ошибка проверки работника:', error);
    throw error;
  }
};

// Получить статистику
export const getStats = async () => {
  try {
    const response = await api.get('/api/stats');
    return response.data;
  } catch (error) {
    console.error('Ошибка получения статистики:', error);
    throw error;
  }
};

export default api;
