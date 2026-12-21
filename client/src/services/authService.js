import {
    apiRequest,
    getToken,
    saveToken,
    removeToken,
} from "./api";

export { getToken };

export const registerUser = async (userData) => {
    const data = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify(userData),
    });

    if (data.token) {
        saveToken(data.token);
    }

    return data;
};

export const loginUser = async (email, password) => {
    const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
    });

    if (data.token) {
        saveToken(data.token);
    }

    return data;
};

export const getCurrentUser = async () => {
    const token = getToken();

    if (!token) {
        return null;
    }

    try {
        const data = await apiRequest("/auth/me");
        return data.user;
    } catch (error) {
        if (error.status === 401) {
            removeToken();
            return null;
        }
        throw error;
    }
};

export const logoutUser = () => {
    removeToken();
};
