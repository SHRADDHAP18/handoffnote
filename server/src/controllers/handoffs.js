import { randomBytes } from 'node:crypto';
import Handoff from '../models/Handoff.js';
import Task from '../models/Task.js';
import { AppError } from '../middleware/errors.js';
import { calculateReadiness } from '../services/readiness.js';

// Ownership is part of the query: someone else's handoff looks identical to a missing one.
async function findOwned(id, userId) {
  const handoff = await Handoff.findOne({ _id: id, userId });
  if (!handoff) throw new AppError(404, 'Handoff not found');
  return handoff;
}

function checkDates({ startDate, endDate }) {
  if (new Date(endDate) < new Date(startDate)) throw new AppError(400, 'End date cannot be before start date');
}

async function withTasks(handoff) {
  const tasks = await Task.find({ handoffId: handoff._id }).sort({ createdAt: 1 });
  return { ...handoff.toObject(), tasks, readiness: calculateReadiness(tasks) };
}

export async function list(req, res) {
  const handoffs = await Handoff.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json(await Promise.all(handoffs.map(withTasks)));
}

export async function create(req, res) {
  checkDates(req.body);
  const handoff = await Handoff.create({ ...req.body, userId: req.userId });
  res.status(201).json(await withTasks(handoff));
}

export async function getOne(req, res) {
  res.json(await withTasks(await findOwned(req.params.id, req.userId)));
}

export async function update(req, res) {
  const handoff = await findOwned(req.params.id, req.userId);
  handoff.set(req.body);
  checkDates(handoff);
  await handoff.save();
  res.json(await withTasks(handoff));
}

export async function remove(req, res) {
  const handoff = await findOwned(req.params.id, req.userId);
  // Tasks first: if the second step fails, the user can simply retry the delete
  await Task.deleteMany({ handoffId: handoff._id });
  await handoff.deleteOne();
  res.status(204).end();
}

export async function publish(req, res) {
  const handoff = await findOwned(req.params.id, req.userId);
  handoff.status = 'published';
  handoff.shareToken ??= randomBytes(24).toString('hex');
  await handoff.save();
  res.json(await withTasks(handoff));
}

export async function unpublish(req, res) {
  const handoff = await findOwned(req.params.id, req.userId);
  handoff.status = 'draft';
  handoff.shareToken = undefined;
  await handoff.save();
  res.json(await withTasks(handoff));
}

export async function getPublic(req, res) {
  const handoff = await Handoff.findOne({ shareToken: req.params.shareToken, status: 'published' });
  if (!handoff) throw new AppError(404, 'This link is invalid or has been revoked');
  const tasks = await Task.find({ handoffId: handoff._id }).select('-handoffId -__v');
  // Explicit allow-list: never leak userId or other internal fields
  const { title, startDate, endDate } = handoff;
  res.json({ title, startDate, endDate, tasks });
}
