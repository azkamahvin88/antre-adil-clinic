// Read-only actions this clinic desk shares with peer agent sites.
export const sharedActions = {
  get_queue_state: { effect: "read", callerOrigins: ["*"], description: "Published clinic queue state." },
  estimate_wait: { effect: "read", callerOrigins: ["*"], description: "Wait estimate with formula for a band." },
};
export async function runShared(name, args = {}) {
  const q = await (await fetch(new URL("../queue.json", import.meta.url))).json();
  const d = q.desk;
  if (name === "get_queue_state") return q;
  if (name === "estimate_wait") {
    const rank = { urgent: 0, priority: 1, regular: 2 };
    const band = rank[args.band] !== undefined ? args.band : "regular";
    let ahead = 0;
    for (const [b, n] of Object.entries(d.queueByBand)) if (rank[b] <= rank[band]) ahead += n;
    const waitMinutes = Math.ceil(ahead * d.avgServiceMinutes / d.countersOpen);
    return { deskId: d.id, band, peopleAhead: ahead, countersOpen: d.countersOpen,
      avgServiceMinutes: d.avgServiceMinutes, waitMinutes,
      formula: `ceil(${ahead} people × ${d.avgServiceMinutes} min ÷ ${d.countersOpen} counters) = ${waitMinutes} min` };
  }
  return { error: `action ${name} is not shared` };
}
