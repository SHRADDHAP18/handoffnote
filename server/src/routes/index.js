import { Router } from 'express';
import * as auth from '../controllers/auth.js';
import * as handoffs from '../controllers/handoffs.js';
import * as tasks from '../controllers/tasks.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { registerSchema, loginSchema, handoffSchema, taskSchema } from '../validators/schemas.js';

const router = Router();

router.post('/auth/register', validate(registerSchema), auth.register);
router.post('/auth/login', validate(loginSchema), auth.login);
router.get('/public/:shareToken', handoffs.getPublic);

router.use(requireAuth); // everything below needs a valid token

router.get('/handoffs', handoffs.list);
router.post('/handoffs', validate(handoffSchema), handoffs.create);
router.get('/handoffs/:id', handoffs.getOne);
router.patch('/handoffs/:id', validate(handoffSchema.partial()), handoffs.update);
router.delete('/handoffs/:id', handoffs.remove);
router.post('/handoffs/:id/publish', handoffs.publish);
router.delete('/handoffs/:id/publish', handoffs.unpublish);

router.post('/handoffs/:id/tasks', validate(taskSchema), tasks.create);
router.patch('/tasks/:id', validate(taskSchema.partial()), tasks.update);
router.delete('/tasks/:id', tasks.remove);

export default router;
