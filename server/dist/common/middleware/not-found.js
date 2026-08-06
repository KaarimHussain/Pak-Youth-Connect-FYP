import { NotFoundError } from "../errors/app-error.js";
export const notFoundHandler = (req, _res, next) => {
    next(new NotFoundError(`Route ${req.method} ${req.originalUrl} not found`));
};
