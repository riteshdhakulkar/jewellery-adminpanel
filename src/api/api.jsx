import axios from "axios";

// ── Base URL — change to your Spring Boot server ──────────────────────────────
export const BASE_URL = "http://localhost:8080/api";

// ── Axios instance ────────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL
});

// Attach Bearer token on every request
api.interceptors.request.use(config => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// On 401, clear storage and redirect to login
api.interceptors.response.use(res => res, err => {
  if (err.response?.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  }
  return Promise.reject(err);
});

// Helper — pull the server error message from any Axios error
export function getErrorMessage(err) {
  return err?.response?.data?.message || err?.response?.data?.error || err?.message || "Something went wrong";
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const loginApi = (username, password) => api.post("/auth/login", {
  username,
  password
}).then(r => r.data);

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const getDashboardStats = () => api.get("/dashboard/stats").then(r => r.data);
export const getRecentProducts = () => api.get("/dashboard/recent-products").then(r => r.data);

// ── Products ──────────────────────────────────────────────────────────────────
export const getProducts = () => api.get("/products").then(r => r.data);

// Product CREATE — backend's addProduct(@RequestParam ...) expects
// multipart/form-data with individual fields (image required).
// IMPORTANT: don't manually set Content-Type here — axios needs to
// auto-generate it (including the required multipart boundary) when
// it detects a FormData body. Setting it manually strips the boundary
// and Spring Boot will fail to parse the request.
export const createProduct = formData => api.post("/products", formData).then(r => r.data);

// Product UPDATE — backend's updateProduct(@RequestBody Product product)
// expects a plain JSON object, NOT multipart/form-data. Sending FormData
// to this endpoint fails silently, which is why status/field updates
// weren't working. Send a plain JS object here (axios will set
// Content-Type: application/json automatically).
export const updateProduct = (id, data) => api.put(`/products/${id}`, data).then(r => r.data);
export const deleteProduct = id => api.delete(`/products/${id}`).then(r => r.data);

// ── Categories ────────────────────────────────────────────────────────────────
export const getCategories = () => api.get("/categories").then(r => r.data);
export const createCategory = data => api.post("/categories", data).then(r => r.data);
export const updateCategory = (id, data) => api.put(`/categories/${id}`, data).then(r => r.data);
export const deleteCategory = id => api.delete(`/categories/${id}`).then(r => r.data);

// ── Sub Categories ────────────────────────────────────────────────────────────
export const getSubCategories = () => api.get("/subcategories").then(r => r.data);
export const createSubCategory = data => api.post("/subcategories", data).then(r => r.data);
export const updateSubCategory = (id, data) => api.put(`/subcategories/${id}`, data).then(r => r.data);
export const deleteSubCategory = id => api.delete(`/subcategories/${id}`).then(r => r.data);

// ── Profile ───────────────────────────────────────────────────────────────────
export const getProfile = () => api.get("/profile").then(r => r.data);
export const updateProfile = data => api.put("/profile", data).then(r => r.data);
export const changePassword = data => api.put("/profile/change-password", data).then(r => r.data);
export default api;