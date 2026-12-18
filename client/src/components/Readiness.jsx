export default function Readiness({ score, warnings }) {
  return (
    <div className="card">
      <strong>{score}% ready to hand off</strong>
      <div className="bar"><div style={{ width: `${score}%` }} /></div>
      {warnings.length > 0 ? (
        <ul>{warnings.map((w) => <li key={w}>{w}</li>)}</ul>
      ) : (
        <p className="muted">Nothing missing.</p>
      )}
    </div>
  );
}
