const LABELS: Record<string, string> = {
  pending: "Čeká",
  confirmed: "Potvrzeno",
  cancelled: "Zrušeno",
};

export default function StatusBadge({ status }: { status: string }) {
  const tone =
    status === "confirmed" ? "badge-success" : status === "cancelled" ? "badge-danger" : "badge-terracotta";
  return <span className={`badge ${tone}`}>{LABELS[status] ?? status}</span>;
}
