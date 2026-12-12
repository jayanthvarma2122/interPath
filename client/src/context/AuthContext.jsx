
import { createContext, useContext } from "react";
import useLocalStorage from "../hooks/useLocalStorage";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useLocalStorage("studyai_user", null);
    const [users, setUsers] = useLocalStorage("studyai_users", []);

    const register = (name, email, password) => {
        const existingUser = users.find(
            (u) => u.email === email
        );

        if (existingUser) {
            return {
                success: false,
                message: "Email already registered"
            };
        }

        const newUser = {
            id: Date.now(),
            name,
            email,
            password
        };

        setUsers([...users, newUser]);

        setUser({
            id: newUser.id,
            name: newUser.name,
            email: newUser.email
        });

        return {
            success: true,
            message: "Registration successful"
        };
    };

    const login = (email, password) => {
        const existingUser = users.find(
            (u) => u.email === email && u.password === password
        );

        if (!existingUser) {
            return {
                success: false,
                message: "Invalid email or password"
            };
        }

        setUser({
            id: existingUser.id,
            name: existingUser.name,
            email: existingUser.email
        });

        return {
            success: true,
            message: "Login successful"
        };
    };

    const logout = () => {
        setUser(null);
    };

    const value = {
        user,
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
