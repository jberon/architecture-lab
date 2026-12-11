import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function AssumptionNotice() {
  return <p className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-muted-foreground">
    <strong className="text-foreground">Fictional case — planning assumptions only.</strong> Cedar Valley Referral Network is invented. All volumes, targets, timings, costs and estimates on these pages are assumptions, not facts about any real organization, measured results or production commitments. This lab uses synthetic data.
  </p>;
}

export function CaseBrief() {
  return <div className="space-y-6">
    <AssumptionNotice />
    <Card>
      <CardHeader><CardTitle>Business case: keep routine referrals moving</CardTitle></CardHeader>
      <CardContent className="space-y-4 text-sm text-muted-foreground">
        <p>A fictional clinic network sends routine outpatient referrals to one partner EMR. Maintenance interrupts submission and staff cannot tell whether resubmitting creates duplicates. The proposed outcome is a trackable handoff, not a claim of faster clinical care. Emergency referrals are out of scope and retain the existing urgent-care escalation route.</p>
        <p><strong className="text-foreground">Assumed scope:</strong> one source application, one partner, JSON referral metadata only, no documents or clinical decision support. Operations owns failed-delivery triage; clinical staff owns referral correctness. Confirm workflow and baseline manual rework with both before funding implementation.</p>
      </CardContent>
    </Card>
    <Card>
      <CardHeader><CardTitle>Stakeholders → acceptance criteria → evidence</CardTitle></CardHeader>
      <CardContent className="space-y-5 text-sm">
        {[
          ["REQ-01 · Referral coordinators", "Know that submission was accepted, even while the partner is offline.", "Assumed acceptance: p95 ingress acknowledgment ≤200 ms at 5 submissions/s; valid accepted items remain pending during a 30-minute partner outage.", "ADR-001 · The lab models queued delivery and an outage toggle. Durable acceptance and latency need backend load/crash tests."],
          ["REQ-02 · Clinical operations", "Avoid duplicate referrals when staff retry.", "Assumed acceptance: identical key and payload repeated within 24 hours returns the same referral; changed payload with that key is rejected; no duplicate partner write in timeout/retry tests.", "ADR-002 · The lab illustrates key reuse. Atomic persistence, retention and downstream duplicate prevention remain proposed."],
          ["REQ-03 · Service desk", "Recover failed handoffs without silently discarding them.", "Assumed acceptance: after 4 failed delivery attempts (initial attempt plus 3 retries), item enters DLQ; alert within 5 minutes; authorized redrive records operator, reason and outcome.", "ADR-003 · Retry, DLQ and redrive are simulated. Alert routing, authorization and durable audit require production verification."],
          ["REQ-04 · Privacy and platform teams", "Limit sensitive data exposure and recover accepted work.", "Assumed acceptance: no raw patient data in logs; unauthorized submissions/redrives denied; restore drill meets RTO/RPO below.", "ADR-004 · Synthetic records are the demo boundary. Security controls, retention policy and recovery drills are proposed, not demonstrated."]
        ].map(([id, need, acceptance, evidence]) => <section key={id} className="border-b last:border-0 pb-4 last:pb-0">
          <h3 className="font-semibold">{id}</h3>
          <p className="mt-1 text-muted-foreground">{need}</p>
          <p className="mt-2">{acceptance}</p>
          <p className="mt-2 text-muted-foreground">{evidence}</p>
        </section>)}
      </CardContent>
    </Card>
    <Card>
      <CardHeader><CardTitle>Service and recovery assumptions</CardTitle></CardHeader>
      <CardContent className="space-y-3 text-sm text-muted-foreground">
        <p><strong className="text-foreground">SLO:</strong> 99.9% valid ingress requests accepted per calendar month (dependency failures count); p95 acknowledgment ≤200 ms. 99% delivered within 60 seconds while the partner is healthy; separately report outage backlog age so exclusions cannot hide delays. Measure at ingress and partner acknowledgment, not browser animation time.</p>
        <p><strong className="text-foreground">RTO / RPO:</strong> restore platform processing within 60 minutes of a declared platform incident. RPO 0 for acknowledged referrals after a single-node/AZ failure requires replicated durable acceptance before 202. Regional disaster RPO ≤15 minutes is a separate backup/replication target. Neither is implemented here; partner downtime is outside platform RTO.</p>
        <p><strong className="text-foreground">Operational guardrails:</strong> alert on oldest queued item &gt;5 minutes or any DLQ item. Assume 7-day queue retention, 24-hour idempotency window, and escalation before expiry. Privacy and records teams must approve separate audit/clinical retention before real data is used.</p>
      </CardContent>
    </Card>
    <Card>
      <CardHeader><CardTitle>Capacity model — assumptions, not benchmarks</CardTitle></CardHeader>
      <CardContent className="space-y-3 text-sm text-muted-foreground">
        <p>5,000 referrals/day ÷ 86,400 seconds ≈ 0.058/s average; design burst 5/s for 10 minutes. Average JSON payload 50 KB, limit 100 KB; attachments excluded. Decimal units: 5,000 × 50 KB = 250 MB/day; 7 days ≈ 1.75 GB raw payload, excluding replicas, indexes, logs and backups.</p>
        <p>Assume partner cap 2 deliveries/s. A 10-minute burst at 5/s adds (5 − 2) × 600 = 1,800 queued items. A 30-minute outage at average arrival rate adds ≈104 items. A combined ≈1,904-item backlog drains in ≈16.3 minutes at net 2 − 0.058 = 1.942/s, only if the partner stays healthy and arrivals return to average.</p>
        <p>At an assumed 0.5-second partner response, concurrency 1 yields 2/s in ideal conditions; start with explicit 2/s rate limiting and validate timeouts, jitter and retry overhead. Successful queue processing starts near 15,000 send/receive/delete operations/day before retries and empty polls. Price region, request billing units, compute, database, monitoring and networking together; no vendor price or load-test result is claimed.</p>
      </CardContent>
    </Card>
  </div>;
}