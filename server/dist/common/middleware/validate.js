export const validateBody = (schema) => (req, _res, next) => {
    const parsed = schema.parse(req.body);
    req.body = parsed;
    next();
};
