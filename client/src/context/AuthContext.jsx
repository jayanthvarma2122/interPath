import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
} from "../services/authService";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    
    useEffect(() => {
        const checkUser = async () => {
            try {
                const currentUser = await getCurrentUser();
                setUser(currentUser);
            } catch (error) {
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        checkUser();
    }, []);

    
    const register = async (name, email, password) => {
        try {
            const data = await registerUser({
                name,
                email,
                password
            });

            setUser(data.user);

            return {
                success: true,
                message: data.message
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    };

    
    const login = async (email, password) => {
        try {
            const data = await loginUser(email, password);

            setUser(data.user);

            return {
                success: true,
                message: data.message
            };
        } catch (error) {
            return {
                success: false,
                message: error.message
            };
        }
    };

    
    const logout = () => {
        logoutUser();
        setUser(null);
    };

    const value = {
        user,
        loading,
        isAuthenticated: !!user,
        register,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
