import Handoff from '../models/Handoff.js';
import Task from '../models/Task.js';
import { AppError } from '../middleware/errors.js';

function checkBlocker(task) {
  if (task.status === 'blocked' && !task.blocker) throw new AppError(400, 'Explain what is blocking this task');
}

// A task has no userId, so ownership is checked through its parent handoff.
async function findOwned(id, userId) {
  const task = await Task.findById(id);
  if (!task || !(await Handoff.exists({ _id: task.handoffId, userId }))) throw new AppError(404, 'Task not found');
  return task;
}

export async function create(req, res) {
  if (!(await Handoff.exists({ _id: req.params.id, userId: req.userId }))) throw new AppError(404, 'Handoff not found');
  checkBlocker(req.body);
  res.status(201).json(await Task.create({ ...req.body, handoffId: req.params.id }));
}

export async function update(req, res) {
  const task = await findOwned(req.params.id, req.userId);
  task.set(req.body);
  checkBlocker(task); // checked after merging, so a partial PATCH cannot bypass it
  await task.save();
  res.json(task);
}

export async function remove(req, res) {
  const task = await findOwned(req.params.id, req.userId);
  await task.deleteOne();
  res.status(204).end();
}
