import { ApiResponse } from "../utils/api-response.js";

export const checkRole = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json(
                new ApiResponse(401, null, "Unauthorized. Please login first.")
            );
        }

        if (!req.user.role) {
            return res.status(403).json(
                new ApiResponse(403, null, "Access denied. No role assigned.")
            );
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json(
                new ApiResponse(403, {
                    message: `Access denied. Required role: ${allowedRoles.join(' or ')}. Your role: ${req.user.role}`
                })
            );
        }

        next();
    };
};

export const isAdmin = checkRole('admin');

export const isModerator = checkRole('admin', 'moderator');
