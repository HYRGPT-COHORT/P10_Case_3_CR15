import apiRequest from "./api";

export const getAllIssues = () => apiRequest("/issues");

export const getIssueById = (id) => apiRequest(`/issues/${id}`);

export const getIssuesByProjectId = (projectId) =>
	apiRequest(`/issues/project/${projectId}`);

export const getIssuesByOwnerId = (ownerId) => apiRequest(`/issues/owner/${ownerId}`);

export const getIssuesByAssigneeId = (assigneeId) =>
	apiRequest(`/issues/assignee/${assigneeId}`);

export const createIssue = (payload) =>
	apiRequest("/issues", {
		method: "POST",
		body: payload,
	});

export const updateIssue = (id, payload) =>
	apiRequest(`/issues/${id}`, {
		method: "PUT",
		body: payload,
	});

export const deleteIssue = (id) =>
	apiRequest(`/issues/${id}`, {
		method: "DELETE",
	});

