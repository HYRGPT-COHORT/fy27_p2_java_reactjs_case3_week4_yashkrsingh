import axios from "axios";

const USER_BASE_URL = "http://localhost:9090/api/users";

const signUp = async (user) => {
    try {
        const response = await axios.post(`${USER_BASE_URL}`, user);
        return response.data;
    } catch (error) {
        console.error("Error signing up:", error);
        throw error;
    }
};

const login = async (credentials) => {
    try {
        const response = await axios.post(`${USER_BASE_URL}/login`, credentials);
        console.log("Login successful:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error logging in:", error);
        throw error;
    }
};

const getAllUsers = async () => {
    try {
        const response = await axios.get(`${USER_BASE_URL}`);
        console.log("Fetched users successfully:", response.data);
        return response.data;
    } catch (error) {
        console.error("Error fetching users:", error);
        throw error;
    }
};

export { signUp, login, getAllUsers };
