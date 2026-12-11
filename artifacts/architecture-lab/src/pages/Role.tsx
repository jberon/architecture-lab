import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, UserCircle, Briefcase, FileCode2, Network } from "lucide-react";
import { AssumptionNotice } from "@/components/CaseBrief";

export default function RoleMapping() {
  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-8 fade-in">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Ownership & Governance</h1>
          <p className="text-muted-foreground mt-2 max-w-2xl">
            Enterprise-wide decision rights and shared responsibilities for this fictional case—not evidence of employment, production delivery or endorsement by any real organization.
          </p>
        </div>
        <UserCircle className="w-12 h-12 text-primary opacity-20 hidden md:block" />
      </div>

      <AssumptionNotice />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-primary" />
              The Fictional Business Need
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-3 text-muted-foreground">
            <p>
              Cedar Valley Referral Network needs a traceable handoff across departments and systems during partner outages without duplicate submissions.
              The Architecture page translates coordinator, operations and privacy needs into REQ-01 through REQ-04, with standards, ownership and trade-offs made explicit.
            </p>
            <p>
              These are invented stakeholder requirements for discussion, not a description of systems or hiring criteria at any real organization.
              A real engagement begins by validating workflows, risk tolerance and platform constraints with stakeholders.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCode2 className="w-5 h-5 text-emerald-500" />
              Demonstrated vs. Proposed
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="space-y-3 text-sm">
              <li className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                <div>
                  <strong className="block text-foreground">Integration & Data Flow</strong>
                  <span className="text-muted-foreground">Demonstrated: browser-modeled queue, retry and failure transitions. Proposed: Azure Service Bus as an illustrative target, durable outbox, partner adapter and production observability.</span>
                </div>
              </li>
              <li className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                <div>
                  <strong className="block text-foreground">Architectural Trade-offs</strong>
                  <span className="text-muted-foreground">Documented: queue alternatives and requirement-linked ADRs. Not demonstrated: vendor procurement, measured cost savings or a production architecture approval.</span>
                </div>
              </li>
              <li className="flex gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                <div>
                  <strong className="block text-foreground">Implementation Guidance</strong>
                  <span className="text-muted-foreground">Provided: reproducible simulation scenarios and proposed acceptance checks. Not demonstrated: team leadership, production scale, security assurance or clinical outcomes.</span>
                </div>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Network className="w-5 h-5" />
            Delivery estimate and release gates
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground leading-relaxed">
          <p className="mb-4">
            Assumed t-shirt size: M for a controlled synthetic-data pilot, 6–8 elapsed weeks with 2 engineers
            (12–16 engineer-weeks), plus part-time architect, QA, security and partner support. This is a planning range,
            not a quote. Assumed allocation: discovery/contracts 1 week; durable intake, outbox and adapter 2–3 weeks;
            recovery, operations and security checks 2 weeks; pilot and handover 1–2 weeks.
          </p>
          <p>
            Dependencies: partner sandbox, schema and rate-limit agreement; platform-approved cloud account/networking;
            service identity and privacy review; named support owner and clinical escalation route. The illustrative
            Azure target remains subject to platform and governance review. Partner access is the critical path.
            More partners, attachments, historical migration or live PHI trigger re-estimation; production release
            timing is not included in this pilot estimate.
          </p>
          <p className="mt-4">Release gates: stakeholders approve REQ-01–04; engineering runs concurrency, outage and crash-recovery checks; security approves access/log handling; operations completes a restore and redrive drill; clinical operations signs off the fallback workflow. Track delivery success, oldest backlog age, duplicate investigations and manual rework against an agreed baseline before claiming business benefit.</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Risks, dependencies and technical debt ownership</CardTitle></CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <p><strong className="text-foreground">Partner semantics — high risk; integration lead.</strong> A timeout may follow a successful partner write. Confirm stable-ID deduplication or implement reconciliation before live delivery. Schema drift and changed rate limits require contract tests and change notification.</p>
          <p><strong className="text-foreground">Unattended backlog — high risk; operations lead.</strong> DLQ is not a resolution. Agree ownership, alert escalation and retention-expiry response; validate the assumed recovery capacity before pilot approval.</p>
          <p><strong className="text-foreground">Browser persistence — deliberate demo debt; platform lead.</strong> Local simulation storage is not replicated durable acceptance. Replace with transactional referral/outbox storage and atomic idempotency before any production use. Prove crash consistency and the assumed RPO with fault injection.</p>
          <p><strong className="text-foreground">Security and audit — production blocker; security/privacy leads.</strong> Synthetic data avoids real patient exposure here; it is not a compliance control set. Identity, least privilege, redacted durable audit, retention approvals and service contractual review are prerequisites for real data.</p>
          <p><strong className="text-foreground">Sizing uncertainty — medium risk; engineering lead.</strong> Validate burst distribution, payload percentiles and partner latency with synthetic load tests. Re-estimate worker concurrency, backlog recovery and cost if assumptions fail. Simulated counters are not benchmark evidence.</p>
        </CardContent>
      </Card>
    </div>
  );
}
