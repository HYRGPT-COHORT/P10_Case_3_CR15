import apiRequest from "./api";

export const createProject = (payload) =>
	apiRequest("/projects", {
		method: "POST",
		body: payload,
	});

export const getAllProjects = () => apiRequest("/projects");

export const getProjectById = (projectId) => apiRequest(`/projects/${projectId}`);

export const updateProject = (projectId, payload) =>
	apiRequest(`/projects/${projectId}`, {
		method: "PUT",
		body: payload,
	});

export const deleteProject = (projectId) =>
	apiRequest(`/projects/${projectId}`, {
		method: "DELETE",
	});

export const getProjectsByOwnerId = (ownerId) =>
	apiRequest(`/projects/owner/${ownerId}`);

