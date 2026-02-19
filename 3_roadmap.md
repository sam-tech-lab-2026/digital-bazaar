**One-Feature Roadmap: Automated Invoice Chaser**  
**Product Codename:** PoliteBot  
**Core Value Prop:** Automated, escalating reminders that chase late invoices so freelancers don't have to.  
**Constraint:** 24-hour build, zero ops overhead, single feature only.]

---

### **Phase 0: The Scope Wall (Pre-Build)**
**Objective:** Define the surgical boundary. If it’s not listed here, it is a nice-to-have and is banned.

**The One Feature:**  
Trigger automated email/SMS sequences based on Stripe invoice due dates until status = `paid`.

**Anti-Features (Explicitly Out of Scope):**  
- [ ] AI-generated message variations (use merge tags only)  
- [ ] Invoice creation/editing (read-only from Stripe)  
- [ ] Payment collection (links redirect to Stripe Checkout)  
- [ ] Multi-user teams/agency seats  
- [ ] File attachments (no PDFs, no S3)  
- [ ] Mobile apps (responsive web only)  
- [ ] "Smart" delay detection (e.g., "client opened email")  

---

### **Phase 1: The 24-Hour Survival Build (Day 1)**

**Goal:** One freelancer can connect Stripe, set 3 reminder rules, and the system sends a "Polite" email automatically when an invoice hits 1 day overdue.

**Hour 0–3: Stripe Connect & Webhooks**  
- **Task:** OAuth flow + webhook handlers  
- **Endpoints:** `invoice.created`, `invoice.paid`, `invoice.voided`  
- **Data Sync:** Store `invoice_id`, `customer_email`, `amount`, `due_date`, `status`, `currency`  
- **Success Checkpoint:** Webhook test payload creates row in DB.

**Hour 3–6: Database Schema (Supabase/Neon)**  
```sql
-- invoices: Mirror of Stripe data + sync status
-- reminder_rules: user_id, tier_1_delay (int), tier_2_delay, tier_3_delay, is_active, channels (email|sms)
-- logs: invoice_id, tier_sent, channel, sent_at, template_used, delivery_status
-- users: clerk_id, stripe_account_id, is_paid (bool)
```
- **Success Checkpoint:** Can query "all open invoices past due_date + X days."

**Hour 6–10: Template Engine (No AI)**  
- **3 Hardcoded HTML Templates:**  
  - **Polite (Day 1):** "Hi {{name}}, just a friendly reminder about invoice {{number}} for {{amount}}..."  
  - **Firm (Day 7):** "This is now overdue. Please remit payment..."  
  - **Final (Day 14):** "Final notice before escalation..."  
- **Merge Tags Only:** `{{name}}`, `{{amount}}`, `{{due_date}}`, `{{invoice_number}}`, `{{payment_url}}`  
- **SMS Variant:** Plain text, 160 chars max.  
- **Success Checkpoint:** Render test email with variables injected.

**Hour 10–14: Cron Logic (The Chaser Engine)**  
- **Trigger:** Vercel Cron job (hourly) or GitHub Actions  
- **Logic:**  
  1. Query open invoices where `now() > due_date + reminder_rules.tier_X_delay`  
  2. Check `logs` table to avoid duplicates (idempotency)  
  3. Send via Resend (email) and Twilio (SMS if `customer.phone` exists in Stripe metadata)  
- **Safety:** "Circuit breaker" – if >10% fail rate, pause and alert.

**Hour 14–18: React Dashboard (Tailwind)**  
- **Views:**  
  - **Connect:** Big Stripe Connect button (OAuth)  
  - **Rules:** 3 sliders (Days after due: [__] Message tone: [Polite/Firm/Final])  
  - **Live Log:** "Sent Firm reminder to Acme Inc ($2,400) – 2 min ago"  
  - **Panic Button:** "Pause All Reminders" (toggles `is_active`)  
- **No Settings:** No profile edit, no team invites.

**Hour 18–24: Auth, Paywall & Deploy**  
- **Auth:** Clerk (magic links only, no passwords)  
- **Paywall:** Stripe Checkout $19/mo. Webhook `checkout.session.completed` → flip `is_paid=true`  
- **Deploy:** Vercel (frontend) + Railway/Render (worker if not serverless)  
- **Launch Check:** Test invoice → due date passed → email received in inbox.

---

### **Phase 2: Launch & Validation (Week 1)**
**Goal:** Prove willingness to pay, not build features.

**Day 2 (Launch):**  
- Tweet: "I built a bot that chases your unpaid invoices so you don't have to. Connects to Stripe in 30s."  
- Link: Stripe Connect OAuth URL (direct, no landing page fluff).  

**Validation Metrics:**  
- **Activation:** % of signups who connect Stripe within 1 hour  
- **Core Action:** First automated chase sent (should happen within 24h for most users)  
- **Retention:** User sends 3+ chases in first week  
- **Willingness to Pay:** % who convert to $19/mo after 7-day trial (or immediate)

**Support (Zero-Ops Protocol):**  
- **Channel:** Public Twitter/X thread only (no private support desk).  
- **Self-Serve:** Disconnect Stripe button in dashboard (kills all webhooks).  
- **Debugging:** Logs table visible in UI (transparency reduces tickets).

---

### **Phase 3: Hardening (Week 2–4)**
*Only execute if >20 active users OR >$500 MRR. Otherwise, loop on Phase 2.*

**Week 2: Reliability**  
- Webhook retry logic (Stripe handles this, but verify idempotency)  
- SMS fallback: If `customer.phone` missing in Stripe, skip SMS tier (don’t build phone collection UI)  

**Week 3: Safety**  
- "Paid" webhook acceleration: If `invoice.paid` arrives mid-sequence, cancel pending cron jobs immediately  
- Unsubscribe link in emails (Resend handles suppression lists automatically)  

**Week 4: Pricing Experiments**  
- A/B test: $19/mo flat vs. 1% of recovered revenue (requires calculating recovered amount via `amount_paid` post-reminder)  

---

### **Success Criteria & Kill Triggers**

**Continue If:**  
- 10+ users connected Stripe in Week 1  
- >30% of chased invoices get paid within 48h of reminder  
- Support load < 2 hrs/week (founder time)

**Kill If:**  
- Users want to upload PDF invoices (scope creep signal)  
- Users ask for "AI tone adjustment" (complexity trap)  
- Stripe API rate limits hit (unlikely, but ops risk)  

---

### **Monetization Implementation**

**MVP Model:** $19/month via Stripe Checkout  
- **Gate:** Rules are read-only until payment. User can connect Stripe and see invoice list (value preview), but "Activate Chasers" button triggers paywall.  
- **No Free Tier:** Survival feature = paid feature.  

**Future (Month 2+):** Performance model (1% of recovered revenue) – requires Stripe Connect read permissions on `charge` objects to calculate delta.

---

**End of Roadmap.**  
*Next action: Start Hour 0. Do not add a feature. Do not build a landing page. Build the chase logic.*