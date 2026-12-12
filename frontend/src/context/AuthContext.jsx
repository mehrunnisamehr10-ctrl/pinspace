
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkUser = async () => {
            const token = localStorage.getItem("pinspace_token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await api.get("/auth/me");
                setUser(response.data.user);
            } catch (error) {
                localStorage.removeItem("pinspace_token");
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkUser();
    }, []);

    const register = async (data) => {
        const response = await api.post("/auth/register", data);

        localStorage.setItem("pinspace_token", response.data.token);
        setUser(response.data.user);

        return response.data;
    };

    const login = async (data) => {
        const response = await api.post("/auth/login", data);

        localStorage.setItem("pinspace_token", response.data.token);
        setUser(response.data.user);

        return response.data;
    };

    const updateProfile = async (formData) => {
        const response = await api.put(
            "/auth/profile",
            formData
        );

        setUser(response.data.user);

        return response.data;
    };

    const logout = () => {
        localStorage.removeItem("pinspace_token");
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                register,
                login,
                logout,
                updateProfile
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
