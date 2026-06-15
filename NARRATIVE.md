# GEICO Auto Damage Claim — Process Narrative

*Reconstructed from the project specification (pools, swim lanes, gateways, amounts and end‑states). This is the single source of truth the simulator and the LangGraph agent are built around.*

---

## 1. Cast of performers

| Pool | Performer / System | Type | Role |
|------|--------------------|------|------|
| **Customer** | **Renata** | 👤 human | The policyholder who has had a collision and files the claim. |
| **GEICO** | **Claims Assistant** | ⚙️ automated | Conversational first‑notice‑of‑loss (FNOL) intake bot. |
| **GEICO** | **Claims Intake & Triage System** | ⚙️ automated | Verifies coverage, runs fraud screening, routes the claim. |
| **GEICO** | **Photo Estimate System** | ⚙️ automated | Builds a repair estimate from uploaded photos. |
| **GEICO** | **Joaquin** — Damage Estimator | 📋 manual | Reviews the system estimate; performs in‑person inspection when photos are insufficient. |
| **GEICO** | **Adaeze** — Claims Adjuster | 📋 manual | Owns disputes, total‑loss decisions and supplement approvals. |
| **GEICO** | **Payments System** | ⚙️ automated | Issues the net payment to Renata and supplement payments to the shop. |
| **Body Shop** | **Body Shop** (collapsed pool) | ✉️ message only | Repairs the vehicle; raises supplements for hidden damage. |

---

## 2. The happy path — Renata's story

Renata is rear‑ended at a stop light on her way home from work. No one is hurt and her car is still drivable, but the rear bumper and trunk are crushed. That evening she opens the GEICO app and starts a claim.

The **Claims Assistant** greets her and walks her through first notice of loss in order:

1. **What happened?** — "I was rear‑ended at a red light."
2. **When?** — date and time of the accident.
3. **Where?** — location / intersection.
4. **Were there any injuries?** — No.
5. **Was another vehicle involved?** — Yes, one other vehicle.
6. **Is the car drivable?** — Yes.
7. **Describe the damage** — rear bumper and trunk crushed.
8. **Which areas are affected?** — rear bumper, trunk, tail lights.
9. **How would you like your estimate — photos or in‑person?** — Photos.

Renata uploads photos of the damage. → **🟡 Moment of Truth: filing is fast, guided and reassuring.**

The **Claims Intake & Triage System** picks up the claim:

- **Gateway 1 — Coverage valid?** Renata's policy is active and the loss is covered → **Yes, continue.**
- **Gateway 2 — Fraud flag raised?** Nothing anomalous; the claim is clean → **No, continue.**

The **Photo Estimate System** analyses her photos and produces an estimate.

- **Gateway 3 — Photos sufficient?** The photos are clear and complete → **Yes, continue.** (If they were not, the claim would route to **Joaquin** for an in‑person inspection.)
- **Joaquin** reviews and confirms the system estimate of **$2,340**.
- **Gateway 4 — Repair cost above total‑loss threshold?** $2,340 is well below the threshold → **No, repairable, continue.**

GEICO presents the estimate to Renata: **estimate $2,340**, less her **$500 deductible**, for a **net payment of $1,840**.

- **Gateway 5 — Estimate accepted or disputed?** Renata accepts → **Payment.** (A dispute would route to **Adaeze** for re‑review.)

The **Payments System** issues **$1,840**. Renata picks **direct deposit (1–2 business days)** over a **mailed check (5–7 days)**. → **🟡 Moment of Truth: getting paid quickly.**

Renata takes the car to the **Body Shop**. Mid‑repair the shop discovers hidden frame damage behind the bumper and raises a **supplement request for $410**.

- **Gateway 6 — Supplement approved or denied?** **Adaeze** reviews the photos and documentation and **approves $410** → the **Payments System** pays the shop directly. (A denial would notify the shop with a dispute option.)

While the car sits disassembled waiting on the supplement decision, Renata gets no proactive update. → **🔴 Moment of Struggle: "No status update while the car sits disassembled."**

The repair completes, the shop is paid, and the claim is closed.

**End state → ✅ Repair Claim Closed.**

---

## 3. The six XOR gateways

| # | Decision | Yes / Accepted path | No / Disputed path |
|---|----------|---------------------|--------------------|
| 1 | **Coverage valid?** | Continue to fraud screen | ❌ Denial letter → **end** |
| 2 | **Fraud flag raised?** | 🔍 Refer to SIU → **end** | Continue to estimate |
| 3 | **Photos sufficient?** | Continue to estimator review | Route to in‑person inspection (Joaquin) |
| 4 | **Repair cost above total‑loss threshold?** | 🚗 Total‑loss settlement → **end** | Continue to estimate presentation |
| 5 | **Estimate accepted or disputed?** | Continue to payment | Adjuster (Adaeze) re‑review |
| 6 | **Supplement approved or denied?** | Pay shop → close | Notify shop, offer dispute |

---

## 4. The four end states

1. **❌ Claim Denied** — coverage failed at Gateway 1.
2. **🔍 Referred to Special Investigations Unit (SIU)** — fraud flag at Gateway 2.
3. **🚗 Total Loss Settlement** — repair cost exceeded the total‑loss threshold at Gateway 4.
4. **✅ Repair Claim Closed** — the main happy path; Renata's story.

---

## 5. Key figures (used verbatim in the UI)

| Item | Value |
|------|-------|
| Deductible | **$500** |
| Repair estimate | **$2,340** |
| Net payment to Renata | **$1,840** |
| Supplement (hidden damage) | **$410** |
| Direct deposit timing | 1–2 business days |
| Mailed check timing | 5–7 business days |

---

## 6. Moments of Truth (MoT) and Moments of Struggle

**Moments of Truth (🟡 amber)** — the customer touchpoints that define the experience:
- Filing the claim (guided, fast FNOL intake).
- Choosing the estimate method (photos vs in‑person).
- Receiving and accepting the estimate.
- Getting paid (and choosing how).
- Claim closure confirmation.

**Moments of Struggle (🔴 red)** — where the experience breaks down:
- **No status update while the car sits disassembled** waiting on the supplement decision — the customer is left in the dark during the highest‑anxiety part of the repair.
