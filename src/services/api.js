import axios from "axios";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

const httpClient = axios.create({
	baseURL: API_BASE_URL,
});

export const apiRequest = async (path, options = {}) => {
	const normalizedPath = path.startsWith("/") ? path : `/${path}`;
	const isFormData = options.body instanceof FormData;

	try {
		const response = await httpClient.request({
			url: normalizedPath,
			method: options.method || "GET",
			headers: {
				...(options.headers || {}),
			},
			data: options.body,
			...(isFormData ? { headers: { ...(options.headers || {}) } } : {}),
		});

		return response.data;
	} catch (error) {
		const message =
			error?.response?.data?.message ||
			error?.response?.data?.error ||
			(typeof error?.response?.data === "string" ? error.response.data : null) ||
			error?.message ||
			"Request failed";

		throw new Error(message);
	}
};

export const getApiBaseUrl = () => API_BASE_URL;

export default apiRequest;
