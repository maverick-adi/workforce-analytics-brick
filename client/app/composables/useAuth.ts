export interface UserSession {
    name: string
    role: 'manager' | 'employee'
    id: string
}

const TOKEN_KEYS = {
    manager: 'analytics_manager_auth_token',
    employee: 'analytics_employee_auth_token'
} as const;

// JWT decoder helper
const decodeJWT = (token: string): UserSession | null => {
    try {
        const base64Url = token.split(".")[1];
        if (!base64Url) return null;
        const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split("")
                .map(function (c) {
                    return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
                })
                .join(""),
        );
        const payload = JSON.parse(jsonPayload);
        return {
            name: payload.name,
            role: payload.role?.toLowerCase() as any,
            id: payload.id || payload.sub,
        };
    } catch {
        return null;
    }
};

export const useAuth = () => {
    const authToken = useState<string>("authToken", () => "");
    const userSession = useState<UserSession | null>("userSession", () => null);

    const syncContext = () => {
        if (!import.meta.client) return;

        const route = useRoute();
        const isManagerRoute = route.path.startsWith('/manager');
        const storageKey = isManagerRoute ? TOKEN_KEYS.manager : TOKEN_KEYS.employee;

        const savedToken = localStorage.getItem(storageKey);
        if (savedToken) {
            authToken.value = savedToken;
            userSession.value = decodeJWT(savedToken);
            useGqlToken(savedToken);
        } else {
            authToken.value = "";
            userSession.value = null;
            useGqlToken("");
        }
    };

    // Initial recovery logic
    if (import.meta.client) {
        syncContext();
    }

    const setToken = (token: string) => {
        const session = decodeJWT(token);
        if (!session) return;

        authToken.value = token;
        userSession.value = session;

        if (import.meta.client) {
            const storageKey = session.role === 'manager' ? TOKEN_KEYS.manager : TOKEN_KEYS.employee;
            localStorage.setItem(storageKey, token);
        }

        // Update nuxt-graphql-client token
        useGqlToken(token);
    };

    const logout = () => {
        if (import.meta.client) {
            const route = useRoute();
            const storageKey = route.path.startsWith('/manager') ? TOKEN_KEYS.manager : TOKEN_KEYS.employee;
            localStorage.removeItem(storageKey);
        }

        authToken.value = "";
        userSession.value = null;
        useGqlToken("");
    };

    return {
        authToken,
        userSession,
        user: userSession,
        isAuthenticated: computed(() => !!userSession.value),
        isManager: computed(() => userSession.value?.role?.toLowerCase() === 'manager'),
        logout,
        setToken,
        syncContext
    }
}
