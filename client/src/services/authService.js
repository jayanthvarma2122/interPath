
const USERS_KEY = "studyai_users";

export const registerUser = async (userData) => {
    const users = JSON.parse(
        localStorage.getItem(USERS_KEY) || "[]"
    );

    const existingUser = users.find(
        (user) => user.email === userData.email
    );

    if (existingUser) {
        throw new Error("User already exists");
    }

    const newUser = {
        id: Date.now(),
        ...userData
    };

    users.push(newUser);

    localStorage.setItem(
        USERS_KEY,
        JSON.stringify(users)
    );

    return newUser;
};

export const loginUser = async (email, password) => {
    const users = JSON.parse(
        localStorage.getItem(USERS_KEY) || "[]"
    );

    const user = users.find(
        (item) =>
            item.email === email &&
            item.password === password
    );

    if (!user) {
        throw new Error("Invalid email or password");
    }

    return user;
};

export const logoutUser = async () => {
    return true;
};
