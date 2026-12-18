import { AppError } from './errors.js';

export const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body ?? {});
  if (!result.success) throw new AppError(400, result.error.issues[0].message);
  req.body = result.data; // unknown fields (e.g. userId) are stripped here
  next();
};
