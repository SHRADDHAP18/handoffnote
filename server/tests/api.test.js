import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';

process.env.JWT_SECRET = 'test-secret';
const URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/handoffnote_test';
const api = () => request(app);
const as = (token) => ({ Authorization: `Bearer ${token}` });
const trip = { title: 'Leave', startDate: '2027-01-05', endDate: '2027-01-15' };
let alice, bob, id;

const register = async (email) =>
  (await api().post('/api/auth/register').send({ name: 'T', email, password: 'password123' })).body.token;

beforeAll(async () => {
  await mongoose.connect(URI);
  await mongoose.connection.dropDatabase();
  await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
  alice = await register('alice@test.com');
  bob = await register('bob@test.com');
});
beforeEach(async () => {
  id = (await api().post('/api/handoffs').set(as(alice)).send(trip)).body._id;
});
afterAll(() => mongoose.disconnect());

test('duplicate email is rejected', async () => {
  const res = await api().post('/api/auth/register').send({ name: 'T', email: 'alice@test.com', password: 'password123' });
  expect(res.status).toBe(409);
});
test('wrong password is rejected', async () => {
  const res = await api().post('/api/auth/login').send({ email: 'alice@test.com', password: 'nope' });
  expect(res.status).toBe(401);
});
test('protected routes need a token', async () => {
  expect((await api().get('/api/handoffs')).status).toBe(401);
});
test('end date before start date is rejected', async () => {
  const res = await api().post('/api/handoffs').set(as(alice)).send({ ...trip, endDate: '2027-01-01' });
  expect(res.status).toBe(400);
});
test('another user cannot read, edit or delete my handoff', async () => {
  const url = `/api/handoffs/${id}`;
  expect((await api().get(url).set(as(bob))).status).toBe(404);
  expect((await api().patch(url).set(as(bob)).send({ title: 'x' })).status).toBe(404);
  expect((await api().delete(url).set(as(bob))).status).toBe(404);
});
test('another user cannot edit my task', async () => {
  const task = await api().post(`/api/handoffs/${id}/tasks`).set(as(alice)).send({ title: 'Invoices' });
  const res = await api().patch(`/api/tasks/${task.body._id}`).set(as(bob)).send({ title: 'x' });
  expect(res.status).toBe(404);
});
test('a blocked task needs a reason, on create and on update', async () => {
  const url = `/api/handoffs/${id}/tasks`;
  expect((await api().post(url).set(as(alice)).send({ title: 'A', status: 'blocked' })).status).toBe(400);
  const task = await api().post(url).set(as(alice)).send({ title: 'A' });
  expect((await api().patch(`/api/tasks/${task.body._id}`).set(as(alice)).send({ status: 'blocked' })).status).toBe(400);
});
test('javascript: links are rejected', async () => {
  const res = await api().post(`/api/handoffs/${id}/tasks`).set(as(alice)).send({ title: 'A', links: ['javascript:alert(1)'] });
  expect(res.status).toBe(400);
});
test('share link works when published and dies when revoked', async () => {
  const url = `/api/handoffs/${id}/publish`;
  const { body } = await api().post(url).set(as(alice));
  const pub = await api().get(`/api/public/${body.shareToken}`);
  expect(pub.status).toBe(200);
  expect(pub.body.userId).toBeUndefined();
  await api().delete(url).set(as(alice));
  expect((await api().get(`/api/public/${body.shareToken}`)).status).toBe(404);
});
test('deleting a handoff deletes its tasks', async () => {
  await api().post(`/api/handoffs/${id}/tasks`).set(as(alice)).send({ title: 'A' });
  expect((await api().delete(`/api/handoffs/${id}`).set(as(alice))).status).toBe(204);
  expect(await mongoose.model('Task').countDocuments({ handoffId: id })).toBe(0);
});
test('a malformed id returns 404 and not a crash', async () => {
  expect((await api().get('/api/handoffs/not-an-id').set(as(alice))).status).toBe(404);
});
