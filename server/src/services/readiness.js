const CHECKS = [
  { label: 'no owner', passes: (task) => Boolean(task.owner?.trim()) },
  { label: 'no next step', passes: (task) => Boolean(task.nextStep?.trim()) },
  { label: 'no due date', passes: (task) => Boolean(task.dueDate) },
];

/**
 * Score = passed checks / total checks, over tasks that are not done.
 * Pure function: no DB, no request object, so it is trivial to unit test.
 */
export function calculateReadiness(tasks) {
  if (tasks.length === 0) return { score: 0, warnings: ['Add at least one task'] };

  const open = tasks.filter((task) => task.status !== 'done');
  if (open.length === 0) return { score: 100, warnings: [] };

  let passed = 0;
  const warnings = [];
  for (const check of CHECKS) {
    const failing = open.filter((task) => !check.passes(task)).length;
    passed += open.length - failing;
    if (failing) warnings.push(`${failing} ${failing === 1 ? 'task has' : 'tasks have'} ${check.label}`);
  }
  return { score: Math.floor((passed / (open.length * CHECKS.length)) * 100), warnings };
}
