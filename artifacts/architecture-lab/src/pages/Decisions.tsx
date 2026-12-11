import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AssumptionNotice } from "@/components/CaseBrief";

export default function Decisions() {
  const adrs = [
    {
      id: "ADR-001",
      title: "Use Async Messaging for EMR Integration",
      status: "Proposed",
      date: "REQ-01 · availability and backlog",
      context: "Clinical referral downstream systems frequently undergo maintenance windows or experience latency spikes. Direct synchronous API calls fail unpredictably.",
      decision: "Use Azure Service Bus as the illustrative target plus a transactional database outbox, assuming an approved Azure landing zone and no strict global ordering requirement. Acknowledge only after durable commit; an outbox publisher retries enqueue independently.",
      consequences: "Partner failure need not block intake, but delivery is eventual and at-least-once: duplicates and reordering must be handled. Outbox reconciliation and queue expiry monitoring are required. Platform and integration owners must validate service fit, partner semantics and recovery evidence before approval. The browser demonstrates decoupling, not durable storage or outage SLOs; its best-effort localStorage can lose state when browser storage is cleared or unavailable."
    },
    {
      id: "ADR-002",
      title: "Mandatory Idempotency Keys on Mutating Endpoints",
      status: "Proposed",
      date: "REQ-02 · duplicate prevention",
      context: "Network instability causes mobile clients to retry requests, resulting in duplicate referrals which pollute the EMR.",
      decision: "For the proposed production API, require an Idempotency-Key for referral creation and atomically persist key, payload hash and response with the referral/outbox. Assume 24-hour retention for production only; reject same-key/different-payload conflicts. Send a stable referral ID downstream.",
      consequences: "The lab prevents duplicates for the same key and payload; changed payloads with that key produce a conflict. Demo referrals and keys remain in best-effort localStorage until Reset State or browser clearing, with no TTL or cached HTTP response. Production needs concurrent-request tests and partner deduplication or reconciliation after ambiguous timeouts; an ingress key alone cannot guarantee exactly-once EMR writes. Production retries after the proposed retention expiry may create a new referral."
    },
    {
      id: "ADR-003",
      title: "DLQ Redrive Pattern instead of Auto-Discard",
      status: "Proposed",
      date: "REQ-03 · operator recovery",
      context: "In this fictional workflow, staff need explicit failed-delivery status rather than silent discard.",
      decision: "Failed messages move to a Dead Letter Queue (DLQ). A dedicated admin UI (simulated in this lab) must be provided to operators to manually inspect and redrive these messages once the underlying issue is resolved.",
      consequences: "Assume 4 failed attempts (initial attempt plus 3 retries) before DLQ and alert within 5 minutes. Redrive is simulated; production requires RBAC, audit, a named on-call owner and expiry escalation. A DLQ reduces silent failure risk but does not guarantee zero loss."
    },
    {
      id: "ADR-004",
      title: "Separate the Synthetic Lab from Production Controls",
      status: "Proposed",
      date: "REQ-04 · privacy and recovery",
      context: "Real referral processing requires access controls, approved data handling and recovery evidence absent from a browser simulation.",
      decision: "Use synthetic data here. Propose OIDC service identity, scoped operator access, encrypted durable storage, redacted telemetry and tested backups in production. Review service eligibility, contracts and retention with privacy/security teams.",
      consequences: "The lab demonstrates no compliance certification, access enforcement or disaster recovery. Production approval depends on negative authorization tests, log inspection and restore drills against the assumed RTO/RPO."
    }
  ];

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8 fade-in">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Architecture Decision Records</h1>
        <p className="text-muted-foreground mt-2">
          Documenting enterprise outcomes, standards, ownership and trade-offs that shape the
          system. Proposed controls are not implemented by the browser-local lab.
        </p>
      </div>

      <AssumptionNotice />
      <Card>
        <CardHeader><CardTitle>Illustrative queue decision and comparison</CardTitle><CardDescription>Planning judgment for the fictional case, not a procurement result or a platform recommendation for any real organization.</CardDescription></CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p><strong className="text-foreground">Azure Service Bus — illustrative target for enterprise review.</strong> Managed queues, dead-lettering and optional sessions/duplicate detection suit enterprise integration. Entity/tier and capacity planning remain open; broker duplicate detection still cannot make downstream side effects exactly-once. Platform ownership, identity integration and operating-model fit could outweigh switching costs, but no service is selected or connected here.</p>
          <p><strong className="text-foreground">Amazon SQS Standard — conditional comparison.</strong> A managed work queue with DLQ and low broker administration could fit one partner and modest volume. At-least-once delivery and possible reordering still make application idempotency mandatory; AWS coupling and separate outbox/audit storage remain trade-offs.</p>
          <p><strong className="text-foreground">RabbitMQ — conditional comparison.</strong> Flexible routing and deployment portability can help where existing expertise or routing requirements justify the burden. Self-hosting adds patching, quorum/replication, backup and on-call work; a managed provider reduces some operations at added cost.</p>
          <p><strong className="text-foreground">Kafka — conditional comparison, not selected for this shape.</strong> Retained replay streams and multiple independent consumers are useful when event history is the product. Partition design, operations and consumer offset handling add complexity for this simple work queue; revisit if fan-out or replay becomes a confirmed requirement.</p>
          <p><strong className="text-foreground">Decision gate:</strong> prioritize operational ownership and reliable recovery, then standards/platform fit and full cost—not raw throughput at this assumed scale. Enterprise architecture owns the target pattern; platform validates the landing zone and approved services, integration validates partner ordering/deduplication, security/privacy reviews identity and data handling, and operations accepts alerting and recovery ownership. No broker is connected in this lab.</p>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {adrs.map((adr) => (
          <Card key={adr.id}>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <Badge variant="outline" className="mb-2 font-mono">{adr.id}</Badge>
                  <CardTitle className="text-xl">{adr.title}</CardTitle>
                </div>
                <Badge className="bg-emerald-500 hover:bg-emerald-600">{adr.status}</Badge>
              </div>
              <CardDescription>Traces to {adr.date}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <h4 className="font-semibold text-foreground mb-1">Context</h4>
                <p className="text-muted-foreground leading-relaxed">{adr.context}</p>
              </div>
              <div className="p-3 bg-muted rounded-md border border-border">
                <h4 className="font-semibold text-foreground mb-1">Decision</h4>
                <p className="text-foreground leading-relaxed">{adr.decision}</p>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-1">Consequences</h4>
                <p className="text-muted-foreground leading-relaxed">{adr.consequences}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
