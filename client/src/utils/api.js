import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
  withCredentials: true
});

// Add these functions as requested
export const analyzeSkills = async (careerGoal, currentSkills) => {
  const response = await api.post('/skills/analyze', { careerGoal, currentSkills });
  return response.data;
};

export const getMySkills = async () => {
  const response = await api.get('/skills/me');
  return response.data;
};

export const markSkillComplete = async (skillId, skillName) => {
  const response = await api.put(`/skills/${skillId}/complete`, { skillName });
  return response.data;
};

export const uploadResume = async (formData) => {
  const response = await api.post('/resumes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export const saveResume = async (resumeId, resumeData, template) => {
  const response = await api.put(`/resumes/${resumeId}`, { resumeData, template });
  return response.data;
};

export const getResumes = async () => {
  const response = await api.get('/resumes');
  return response.data;
};

export const deleteResume = async (resumeId) => {
  const response = await api.delete(`/resumes/${resumeId}`);
  return response.data;
};

export const getJobs = async (category = '', search = '') => {
  const response = await api.get(`/jobs?category=${category}&search=${search}`);
  return response.data;
};

export const getJobById = async (jobId) => {
  const response = await api.get(`/jobs/${jobId}`);
  return response.data;
};

export const generateApplicationEmail = async (jobId) => {
  const response = await api.post(`/jobs/${jobId}/generate-email`);
  return response.data;
};

export const getLatestResume = async () => {
  const response = await api.get('/resumes/latest');
  return response.data;
};

export const sendApplicationEmail = async (jobId, recipientEmail, emailBody) => {
  const response = await api.post(`/jobs/${jobId}/send-email`, { recipientEmail, emailBody });
  return response.data;
};

export const sendMessageWithAttachment = async (userId, content, file) => {
  const formData = new FormData();
  formData.append('content', content);
  if (file) formData.append('attachment', file);
  const response = await api.post(`/chat/${userId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
};

export default api;

// Chat API
export const getConversationList = async () => {
  const response = await api.get('/chat');
  return response.data;
};

export const getConversation = async (userId) => {
  const response = await api.get(`/chat/${userId}`);
  return response.data;
};

export const sendMessage = async (userId, content) => {
  const response = await api.post(`/chat/${userId}`, { content });
  return response.data;
};

export const getUnreadCount = async () => {
  const response = await api.get('/chat/unread');
  return response.data;
};

// Teacher API
export const getMyStudents = async () => {
  const response = await api.get('/auth/my-students');
  return response.data;
};

export const getStudentSkills = async (userId) => {
  const response = await api.get(`/skills/${userId}`);
  return response.data;
};

export const getUnassignedStudents = async () => {
  const response = await api.get('/auth/unassigned-students');
  return response.data;
};

export const claimUnassignedStudents = async () => {
  const response = await api.post('/auth/claim-students');
  return response.data;
};

export const assignStudent = async (studentId) => {
  const response = await api.post(`/auth/assign-student/${studentId}`);
  return response.data;
};

export const removeStudent = async (studentId) => {
  const response = await api.delete(`/auth/students/${studentId}`);
  return response.data;
};

export const getAllUsers = async () => {
  const response = await api.get('/auth/all-users');
  return response.data;
};

export const deleteUser = async (userId) => {
  const response = await api.delete(`/auth/users/${userId}`);
  return response.data;
};

export const resetUserPassword = async (email, newPassword) => {
  const response = await api.post('/auth/reset-password', { email, newPassword });
  return response.data;
};
