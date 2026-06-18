import api from "./axios";

export const authService = {
	login: (email, password) => api.post("/auth/login", { email, password }),
	register: userData => api.post("/auth/register", userData),
	logout: () => api.post("/auth/logout"),
	refresh: () => api.post("/auth/refresh"),
	getCurrentUser: () => api.get("/auth/me"),
	updateProfile: profileData => api.put("/auth/me", profileData),
	changePassword: (currentPassword, newPassword) =>
		api.put("/auth/me/password", { currentPassword, newPassword }),
	forgotPassword: email => api.post("/auth/forgot-password", { email }),
	resetPassword: (token, newPassword) =>
		api.post("/auth/reset-password", { token, newPassword }),
};

export const coursesService = {
	getAll: (params = {}) => api.get("/courses", { params }),
	getEnrolled: () => api.get("/courses/enrolled"),
	getLibrary: () => api.get("/courses/library"),
	getMine: () => api.get("/courses/instructor/mine"),
	getPending: () => api.get("/courses/pending"),
	getById: courseId => api.get(`/courses/${courseId}`),
	create: courseData => api.post("/courses", courseData),
	update: (courseId, courseData) => api.put(`/courses/${courseId}`, courseData),
	delete: courseId => api.delete(`/courses/${courseId}`),
	approve: courseId => api.post(`/courses/${courseId}/approve`),
	reject: courseId => api.post(`/courses/${courseId}/reject`),
	submit: courseId => api.post(`/courses/${courseId}/submit`),
	enroll: courseId => api.post(`/courses/${courseId}/enroll`),
	getAdminStats: () => api.get("/courses/admin/stats"),
};

export const lessonsService = {
	getByCourse: courseId => api.get(`/courses/${courseId}/lessons`),
	markComplete: (courseId, lessonId) =>
		api.post(`/progress/${courseId}/lessons/${lessonId}/complete`),
	create: (courseId, lessonData) =>
		api.post(`/courses/${courseId}/lessons`, lessonData),
	update: (courseId, lessonId, lessonData) =>
		api.put(`/courses/${courseId}/lessons/${lessonId}`, lessonData),
	delete: (courseId, lessonId) =>
		api.delete(`/courses/${courseId}/lessons/${lessonId}`),
	reorder: (courseId, lessonIds) =>
		api.put(`/courses/${courseId}/lessons/reorder`, { order: lessonIds }),
};

export const commentsService = {
	getByLesson: lessonId => api.get(`/lessons/${lessonId}/comments`),
	create: (lessonId, content) =>
		api.post(`/lessons/${lessonId}/comments`, { content }),
	toggleLike: commentId => api.post(`/comments/${commentId}/like`),
	proposeNote: commentId => api.post(`/comments/${commentId}/propose-note`),
	approveNote: commentId => api.post(`/comments/${commentId}/approve`),
	rejectNote: commentId => api.post(`/comments/${commentId}/reject`),
	revokeNote: commentId => api.delete(`/comments/${commentId}/revoke-note`),
};

export const assignmentsService = {
	getMine: lessonId => api.get(`/lessons/${lessonId}/assignments/mine`),
	getAllForLesson: lessonId => api.get(`/lessons/${lessonId}/assignments`),
	submit: (lessonId, submissionData) =>
		api.post(`/lessons/${lessonId}/assignments`, submissionData),
	review: (submissionId, status, feedback) =>
		api.put(`/assignments/${submissionId}`, { status, feedback }),
	getFile: submissionId => api.get(`/assignments/${submissionId}/file`),
};

export const progressService = {
	getCourseProgress: courseId => api.get(`/progress/${courseId}`),
	submitQuizResult: (courseId, passed) =>
		api.post(`/progress/${courseId}/quiz`, { passed }),
};

export const userService = {
	getAll: () => api.get("/admin/users"),
	update: (userId, userData) => api.put(`/admin/users/${userId}`, userData),
	delete: userId => api.delete(`/admin/users/${userId}`),
};

export const supportService = {
	getTickets: () => api.get("/support/tickets"),
	createTicket: ticketData => api.post("/support/tickets", ticketData),
	updateTicket: (ticketId, updateData) =>
		api.put(`/support/tickets/${ticketId}`, updateData),
};
