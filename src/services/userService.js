import apiRequest, { getApiBaseUrl } from "./api";

const AUTH_STORAGE_KEY = "its-current-user";
const USERS_BASE_PATH = "/users";

const buildUsersPath = (path = "") => {
	if (!path) {
		return USERS_BASE_PATH;
	}

	const normalizedPath = path.startsWith("/") ? path : `/${path}`;
	return `${USERS_BASE_PATH}${normalizedPath}`;
};

export const signupUser = (payload) =>
	apiRequest(buildUsersPath("/signup"), {
		method: "POST",
		body: payload,
	});

export const loginUser = (payload) =>
	apiRequest(buildUsersPath("/login"), {
		method: "POST",
		body: payload,
	});

export const getAllUsers = () => apiRequest(buildUsersPath());

export const getUserById = (userId) => apiRequest(buildUsersPath(`/${userId}`));

export const uploadAvatar = (file) => {
	const formData = new FormData();
	formData.append("file", file);

	return apiRequest(buildUsersPath("/upload-avatar"), {
		method: "POST",
		body: formData,
	});
};

export const getAvatarUrl = (profilePath) => {
	if (!profilePath) {
		return "/default-avatar.svg";
	}

	if (profilePath.startsWith("http")) {
		return profilePath;
	}

	if (profilePath.startsWith("/api/")) {
		return profilePath;
	}

	if (profilePath.includes("default-avatar")) {
		return "/default-avatar.svg";
	}

	const fileName = profilePath.split("/").pop();
	if (!fileName) {
		return "/default-avatar.svg";
	}

	const normalizedBaseUrl = getApiBaseUrl().replace(/\/$/, "");
	const avatarPath = `/users/avatar/${fileName}`;

	return `${normalizedBaseUrl}${avatarPath}`;
};

export const persistCurrentUser = (user) => {
	localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
};

export const getCurrentUser = () => {
	const value = localStorage.getItem(AUTH_STORAGE_KEY);
	if (!value) {
		return null;
	}

	try {
		return JSON.parse(value);
	} catch {
		localStorage.removeItem(AUTH_STORAGE_KEY);
		return null;
	}
};

export const clearCurrentUser = () => {
	localStorage.removeItem(AUTH_STORAGE_KEY);
};

