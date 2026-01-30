import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000',
    headers: {
        'Content-Type': 'application/json',
    },
});

export const checkHealth = async () => {
    try {
        const response = await api.get('/health');
        return response.data;
    } catch (error) {
        console.error("Health check failed:", error);
        return { status: "error" };
    }
};

// Interceptor to add Token
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const login = async (email, password) => {
    const formData = new FormData();
    formData.append('username', email); // OAuth2 expects 'username'
    formData.append('password', password);
    const response = await api.post('/token', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const register = async (email, password) => {
    const response = await api.post('/register', { email, password });
    return response.data;
};

export const getHistory = async () => {
    const response = await api.get('/api/history');
    return response.data;
};

export const getInterviewDetail = async (id) => {
    const response = await api.get(`/api/interview/${id}`);
    return response.data;
};

export const checkAtsScore = async (file, jobDescription) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('job_description', jobDescription);

    const response = await api.post('/api/ats-check', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const getAtsHistory = async () => {
    const response = await api.get('/api/ats-history');
    return response.data;
};


export const uploadResume = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/api/upload-resume', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const generateQuestions = async (resumeText, jobDescription, interviewType = "Technical Interview") => {
    const response = await api.post('/api/generate-questions', {
        resume_text: resumeText,
        job_description: jobDescription,
        count: 5,
        interview_type: interviewType
    });
    return response.data;
};

export const evaluateInterview = async (jobDescription, qaList) => {
    const response = await api.post('/api/evaluate', {
        job_description: jobDescription,
        qa_list: qaList
    });
    return response.data;
};

export default api;
