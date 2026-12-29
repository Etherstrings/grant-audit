// Reconcile one entitlement per order at an agreed cut-off, using integer units.
export function analyze(input) {
  const {events} = input ?? {};
  if (!Array.isArray(events) || !events.length || events.length > 20000)
    throw Error('Expected 1–20000 events.');
  const seen = new Map(), groups = new Map();
  const name = x => typeof x === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,47}$/.test(x);
  const kinds = ['paid','refund','grant','revoke'];
  let duplicates=0;
  events.forEach((e,i) => {
    if (!e || !name(e.id) || !name(e.order) || !kinds.includes(e.kind) ||
        !Number.isSafeInteger(e.units) || e.units <= 0 || e.units > 1000000000)
      throw Error('Invalid event at row '+(i+1));
    const {order,id,kind,units}=e;
    const fingerprint = JSON.stringify([order, kind, units]);
    if (seen.has(id)) {
      if (seen.get(id)!==fingerprint) throw Error('Conflicting event ID at row '+(i+1));
      duplicates++; return;
    }
    seen.set(id,fingerprint);
    if (!groups.has(order)) groups.set(order,{order,paid:0,refund:0,grant:0,revoke:0,payments:0});
    const group=groups.get(order);
    group[kind]+=units;
    if (kind==='paid') group.payments++;
  });
  const orders=[...groups.values()].map(g=>{
    const expected=g.paid-g.refund, actual=g.grant-g.revoke;
    const issues=[];
    if (!g.payments) issues.push('no_payment');
    if (g.payments>1) issues.push('multiple_payments');
    if (expected<0) issues.push('excess_refund');
    if (actual<0) issues.push('excess_revoke');
    if (!issues.length) {
      if (actual<expected) issues.push('under_granted');
      if (actual>expected) issues.push(g.refund ? 'excess_after_refund' : 'over_granted');
    }
    return {...g,expected,actual,delta:actual-expected,issues};
  });
  const flagged=orders.filter(o=>o.issues.length).length;
  return {review:flagged>0,flagged,duplicates,uniqueEvents:seen.size,orders};
}
