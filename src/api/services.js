import api from "./axios";

export const authService = {
	login: (email, password) => api.post("/auth/login", { email, password }),
	register: userData => api.post("/auth/register", userData),
	logout: () => api.post("/auth/logout"),
	getCurrentUser: () => api.get("/auth/me"),
};

export const coursesService = {
	getAll: (params = {}) => api.get("/courses", { params }),
	getEnrolled: (params = {}) => api.get("/courses", { params: { enrolled: true, ...params } }),
	getLibrary: (params = {}) => api.get("/courses", { params: { enrolled: false, ...params } }),
	getById: courseId => api.get(`/courses/${courseId}`),
};

export const lessonsService = {
	getByCourse: courseId => api.get(`/courses/${courseId}/lessons`),
	markComplete: (courseId, lessonId) =>
		api.post(`/courses/${courseId}/lessons/${lessonId}/complete`),
};

export const progressService = {
	getCourseProgress: courseId => api.get(`/courses/${courseId}/progress`),
};

export const adminService = {
	getUsers: () => api.get("/admin/users"),
	createUser: userData => api.post("/admin/users", userData),
	updateUser: (userId, userData) => api.put(`/admin/users/${userId}`, userData),
};

export const supportService = {
	createTicket: ticketData => api.post("/support/tickets", ticketData),
	respondToTicket: (ticketId, message) =>
		api.post(`/admin/support/${ticketId}/respond`, { message }),
};
