// Shared process model — mirrors backend/agent and NARRATIVE.md.

export const POOLS = {
  customer: { label: "Customer", color: "#A855F7" },
  geico: { label: "GEICO", color: "#3B82F6" },
  bodyshop: { label: "Body Shop", color: "#94A3B8" },
};

export const TYPE_ICON = { automated: "⚙️", human: "👤", manual: "📋", message: "✉️" };

export const NODES = [
  { id: "intake", name: "Claims Assistant", pool: "geico", lane: "Claims Assistant", type: "automated", desc: "Conversational FNOL intake.", mot: true, motLabel: "Filing the claim" },
  { id: "coverage_verify", name: "Coverage Verification", pool: "geico", lane: "Intake & Triage System", type: "automated", desc: "Checks the policy is active and the loss is covered.", gateway: 1 },
  { id: "fraud_screen", name: "Fraud Screening", pool: "geico", lane: "Intake & Triage System", type: "automated", desc: "Runs fraud indicators on the claim.", gateway: 2 },
  { id: "estimate", name: "Photo Estimate", pool: "geico", lane: "Photo Estimate System", type: "automated", desc: "Generates a repair estimate from photos.", gateway: 3 },
  { id: "estimator_review", name: "Estimator Review (Joaquin)", pool: "geico", lane: "Damage Estimator", type: "manual", desc: "Joaquin confirms the estimate or inspects in person.", gateway: 4 },
  { id: "present_estimate", name: "Present Estimate", pool: "geico", lane: "Intake & Triage System", type: "automated", desc: "Presents estimate, deductible and net payment.", gateway: 5, mot: true, motLabel: "Receiving the estimate" },
  { id: "payment", name: "Payment", pool: "geico", lane: "Payments System", type: "automated", desc: "Issues the net payment of $1,840.", mot: true, motLabel: "Getting paid" },
  { id: "supplement", name: "Supplement Review (Adaeze)", pool: "geico", lane: "Claims Adjuster", type: "manual", desc: "Adaeze approves or denies a $410 supplement.", gateway: 6 },
  { id: "closure", name: "Claim Closed", pool: "geico", lane: "Intake & Triage System", type: "automated", desc: "Repair complete, shop paid, claim closed.", mot: true, motLabel: "Claim closure" },
];

export const GATEWAYS = {
  1: { q: "Coverage valid?", yes: "Continue", no: "Denial letter → END" },
  2: { q: "Fraud flag raised?", yes: "Refer to SIU → END", no: "Continue" },
  3: { q: "Photos sufficient?", yes: "Continue", no: "In-person inspection" },
  4: { q: "Repair cost above total-loss threshold?", yes: "Total-loss → END", no: "Repairable, continue" },
  5: { q: "Estimate accepted or disputed?", yes: "Payment", no: "Adjuster re-review" },
  6: { q: "Supplement approved or denied?", yes: "Pay shop → close", no: "Notify shop, dispute option" },
};

export const END_STATES = {
  denied: { icon: "❌", label: "Claim Denied", sub: "Coverage failure at Gateway 1", color: "#EF4444" },
  siu: { icon: "🔍", label: "Referred to Special Investigations", sub: "Fraud flag at Gateway 2", color: "#F59E0B" },
  total_loss: { icon: "🚗", label: "Total Loss Settlement", sub: "Above threshold at Gateway 4", color: "#F59E0B" },
  closed: { icon: "✅", label: "Repair Claim Closed", sub: "Main path — Renata's story", color: "#22C55E" },
};

export const MONEY = { deductible: 500, estimate: 2340, net: 1840, supplement: 410 };

export const DEFAULT_SCENARIO = {
  coverage_valid: true,
  fraud_flagged: false,
  photos_sufficient: true,
  total_loss: false,
  estimate_accepted: true,
};
