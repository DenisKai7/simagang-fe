export const API_ENDPOINTS = {
    // =================================================================
    // --- AUTHENTICATION ENDPOINTS ---
    // =================================================================
    AUTH: {
        LOGIN: "/auth/login",
        LOGOUT: "/auth/logout",
        REGISTER: "/auth/register",
        REFRESH_TOKEN: "/auth/refresh-token",
        PROFILE: "/auth/me"
    },

    // =================================================================
    // --- USER-FACING ENDPOINTS ---
    // =================================================================
    USER: {
        PENDAFTARAN: {
            BASE: "/users/pendaftaran",
            GET: "/users/pendaftaran/me",
            DELETE: (id) => `/users/pendaftaran/${id}`,
            SCANKTP: "/extract-ktp",
            SAVEKTP: "/ktp/save",
            CHECKPYHEALTH: "/health",
            CHECKNEXTHEALTH: "/health",
            SUBMIT: "/users/pendaftaran",
            GET_STATUS: "/users/pendaftaran/me"
        },
        LOGBOOK: {
            BASE: "/users/logbook",
            GET: "/users/logbook/me",
            DELETE_MANY: "/users/logbook/delete-many",
            GET_BY_ID: (id) => `/users/logbook/${id}`
        },
        INSTITUTIONS: {
            CREATE: "/users/institutions",
            GET: `/users/institutions`,
            UPDATE: `/users/institutions`,
            DELETE: `/users/institutions`
        },
        DASHBOARD: {
            OVERVIEW: "/users/dashboards"
        },
        PROJECTS: {
            GET_ASSIGNED: "/users/projects"
        },
        KTP: {
            GET: "/users/ktp",
            CREATE: "/users/ktp",
            DELETE: (id) => `/users/ktp/${id}`
        },
        SERTIFIKAT: {
            CREATE: "/users/sertifikat",
            GET_MY_CERTIFICATE: "/users/sertifikat",
            GET_ELIGIBILITY_STATUS: "/users/sertifikat/eligibility-status"
        },
        CERTIFICATE_CONFIG: {
            GET_ACTIVE: "/users/certificate-configs"
        }
    },

    // =================================================================
    // --- ADMIN ENDPOINTS ---
    // =================================================================
    ADMIN: {
        USERS: {
            GET_ALL: "/admin/users",
            CREATE: "/admin/users",
            GET_BY_ID: (id) => `/admin/users/${id}`,
            UPDATE: (id) => `/admin/users/${id}`,
            DELETE: (id) => `/admin/users/${id}`,
            DELETE_MANY: "/admin/users/delete-many"
        },
        PENDAFTARAN: {
            GET_ALL: "/admin/pendaftaran",
            DELETE: (id) => `/admin/pendaftaran/${id}`,
            DELETE_MANY: "/admin/pendaftaran/delete-many",
            VERIFY: (id) => `/admin/pendaftaran/${id}/verify`,
            VERIFY_MANY: "/admin/pendaftaran/verify-many",
            UPDATE_STATUS_MAGANG: (id) => `/admin/pendaftaran/${id}/status-magang`,
            UPDATE_STATUS_MAGANG_MANY: "/admin/pendaftaran/status-magang-many"
        },
        LOGBOOK: {
            GET_ALL: "/admin/logbook",
            VALIDATE: (id) => `/admin/logbook/${id}/validate`,
            VALIDATE_MANY: "/admin/logbook/validate-many"
        },
        SERTIFIKAT: {
            GET_ALL: "/admin/sertifikat",
            CREATE: "/admin/sertifikat",
            GET_BY_USER_ID: (userId) => `/admin/sertifikat/${userId}`,
            DELETE: (id) => `/admin/sertifikat/${id}`,
            DELETE_MANY: "/admin/sertifikat/delete-many",
            GRADUATED_USERS: "/admin/sertifikat/graduated-users"
        },
        INSTITUTIONS: {
            GET_ALL: "/admin/institutions",
            DELETE: (id) => `/admin/institutions/${id}`,
            DELETE_MANY: "/admin/institutions/delete-many",
        },
        CERTIFICATE_CONFIGS: {
            GET_ALL: "/admin/certificate-configs",
            CREATE: "/admin/certificate-configs",
            UPDATE: (id) => `/admin/certificate-configs/${id}`,
            DELETE: (id) => `/admin/certificate-configs/${id}`,
            DELETE_MANY: "/admin/certificate-configs/delete-many",
            SET_ACTIVE: (id) => `/admin/certificate-configs/${id}/set-active`
        },
        PROJECTS: {
            GET_ALL: "/admin/projects",
            CREATE: "/admin/projects",
            GET_BY_ID: (id) => `/admin/projects/${id}`,
            UPDATE: (id) => `/admin/projects/${id}`,
            DELETE: (id) => `/admin/projects/${id}`,
            DELETE_MANY: "/admin/projects/delete-many",
            ASSIGNABLE_USERS: "/admin/projects/assignable-users"
        },
        DASHBOARD: {
            OVERVIEW: "/admin/dashboards"
        },
        KTP: {
            ADMIN_KTP: "/admin/ktp",
            DELETE_MANY: "/admin/ktp/delete-many",
            DELETE: (id) => `/admin/ktp/${id}`
        }
    },
};

