import { calculateReadiness } from '../src/services/readiness.js';

const full = { status: 'todo', owner: 'Asha', nextStep: 'Email vendor', dueDate: new Date() };

test('no tasks scores 0', () => {
  expect(calculateReadiness([]).score).toBe(0);
});
test('complete task scores 100', () => {
  expect(calculateReadiness([full])).toEqual({ score: 100, warnings: [] });
});
test('one missing field out of three scores 66 and warns', () => {
  expect(calculateReadiness([{ ...full, owner: '' }])).toEqual({ score: 66, warnings: ['1 task has no owner'] });
});
test('done tasks are ignored', () => {
  expect(calculateReadiness([full, { status: 'done' }]).score).toBe(100);
});
