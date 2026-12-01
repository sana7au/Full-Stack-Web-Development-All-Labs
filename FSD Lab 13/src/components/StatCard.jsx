export default function StatCard({ label, value }) {
  return (
    <div className="card stat">
      <p>{label}</p>
      <h2>{value}</h2>
    </div>
  );
}
