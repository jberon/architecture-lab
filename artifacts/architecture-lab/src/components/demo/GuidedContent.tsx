export function GuidedContent({ step }: any) {
  switch (step) {
    case 1:
      return (
        <>
          <h2 className="text-2xl font-bold">1. Reliable Handoffs</h2>
          <div className="space-y-4 text-base">
            <div>
              <strong className="block text-foreground mb-1">What happens:</strong>
              <p className="text-muted-foreground">Different departments need reliable handoffs. A clinic sends a referral to a specialist. Direct calls tie the clinic's work to the specialist's immediate availability.</p>
            </div>
            <div>
              <strong className="block text-foreground mb-1">What we recommend:</strong>
              <p className="text-muted-foreground">For work that can wait, agree on clear ownership for receipt, status, and failure rather than applying universal asynchronous patterns everywhere.</p>
            </div>
            <div>
              <strong className="block text-foreground mb-1">Why it matters:</strong>
              <p className="text-muted-foreground">It protects the clinic's workflow from downstream downtime. The clinic gets a fast confirmation, and the platform handles the wait.</p>
            </div>
            <div className="bg-primary/5 p-4 rounded-lg border border-primary/10">
              <strong className="block text-primary text-sm uppercase tracking-wide mb-1">Speak-aloud</strong>
              <p className="text-foreground italic">"For work that can wait, we need an agreed standard for handoffs so clinical staff don't have to track temporary system failures."</p>
            </div>
          </div>
        </>
      );
    case 2:
      return (
        <>
          <h2 className="text-2xl font-bold">2. Shared Receipt Standard</h2>
          <div className="space-y-4 text-base">
            <div>
              <strong className="block text-foreground mb-1">What happens:</strong>
              <p className="text-muted-foreground">Even before you click, our proposed standard expects a durable save. In this simulation, clicking send just holds the referral in browser memory.</p>
            </div>
            <div>
              <strong className="block text-foreground mb-1">What we recommend:</strong>
              <p className="text-muted-foreground">Save the referral data and a "needs-sending" task together in the database before acknowledging the request.</p>
            </div>
            <div>
              <strong className="block text-foreground mb-1">Why it matters:</strong>
              <p className="text-muted-foreground">This outbox pattern closes the gap between saving data and sending it to a broker. It does not guarantee zero loss; it requires active monitoring and recovery processes.</p>
            </div>
            <div className="bg-primary/5 p-4 rounded-lg border border-primary/10">
              <strong className="block text-primary text-sm uppercase tracking-wide mb-1">Speak-aloud</strong>
              <p className="text-foreground italic">"We only tell the clinic 'got it' after we've securely saved both the referral and the instruction to deliver it."</p>
            </div>
          </div>
        </>
      );
    case 3:
      return (
        <>
          <h2 className="text-2xl font-bold">3. Destination Outage</h2>
          <div className="space-y-4 text-base">
            <div>
              <strong className="block text-foreground mb-1">What happens:</strong>
              <p className="text-muted-foreground">The destination system goes offline. This browser simulation retries a few times, then flags the item as needing attention.</p>
            </div>
            <div>
              <strong className="block text-foreground mb-1">What we recommend:</strong>
              <p className="text-muted-foreground">Real platforms need bounded retries, alerting, expiry, and clear escalation paths for failing messages, which are not implemented here.</p>
            </div>
            <div>
              <strong className="block text-foreground mb-1">Why it matters:</strong>
              <p className="text-muted-foreground">Infinite retries overwhelm recovering systems. Moving failing work aside protects the platform and flags it for operations to investigate.</p>
            </div>
            <div className="bg-primary/5 p-4 rounded-lg border border-primary/10">
              <strong className="block text-primary text-sm uppercase tracking-wide mb-1">Speak-aloud</strong>
              <p className="text-foreground italic">"If the destination is down, we back off. If it stays down, we flag it for an operator rather than dropping the request or retrying forever."</p>
            </div>
          </div>
        </>
      );
    case 4:
      return (
        <>
          <h2 className="text-2xl font-bold">4. Recover & Duplicate</h2>
          <div className="space-y-4 text-base">
            <div>
              <strong className="block text-foreground mb-1">What happens:</strong>
              <p className="text-muted-foreground">We recover the system and replay. The duplicate action here repeats the intake step with the exact same key. A real partner might have saved the data but lost the acknowledgement.</p>
            </div>
            <div>
              <strong className="block text-foreground mb-1">What we recommend:</strong>
              <p className="text-muted-foreground">The integration team must agree on stable key handling and check the partner's actual outcome before blindly retrying.</p>
            </div>
            <div>
              <strong className="block text-foreground mb-1">Why it matters:</strong>
              <p className="text-muted-foreground">Sending the same data twice causes confusion. An idempotency key helps, but we still need clear rules on how to verify success during ambiguous failures.</p>
            </div>
            <div className="bg-primary/5 p-4 rounded-lg border border-primary/10">
              <strong className="block text-primary text-sm uppercase tracking-wide mb-1">Speak-aloud</strong>
              <p className="text-foreground italic">"When a failure is ambiguous, we use stable keys and check the partner's status before retrying the work."</p>
            </div>
          </div>
        </>
      );
    case 5:
      return (
        <>
          <h2 className="text-2xl font-bold">5. Enterprise Adoption</h2>
          <div className="space-y-4 text-base">
            <div>
              <strong className="block text-foreground mb-1">What happens:</strong>
              <p className="text-muted-foreground">This browser example illustrates a shared handoff standard. Enterprise architecture is broader: connecting business capabilities, information, applications, and technology to guide reuse and investment.</p>
            </div>
            <div>
              <strong className="block text-foreground mb-1">What we recommend:</strong>
              <p className="text-muted-foreground">First understand existing systems and standards. Test one workflow with the relevant teams. Measure delivery visibility, manual rework, and recovery time against a baseline before broader reuse.</p>
            </div>
            <div>
              <strong className="block text-foreground mb-1">Why it matters:</strong>
              <p className="text-muted-foreground">Immediate-response requirements or partner constraints may dictate other approaches. Explicit standards help us know when to use which pattern.</p>
            </div>
            <div className="bg-muted p-4 rounded-lg text-sm text-muted-foreground space-y-2">
              <strong className="block text-foreground">Proposed Ownership & Exceptions:</strong>
              <p><strong>EA:</strong> Aligns business needs with standards. <strong>Solution/Delivery:</strong> Designs and implements. <strong>Platform/Security:</strong> Validates approved capabilities. <strong>Operations and business owners:</strong> Agree on service expectations, monitoring, and escalation.</p>
              <p>When making exceptions, document the reason, risks, accountable owner, and review point.</p>
              <p className="font-medium text-foreground">Ask: Which standards do teams already share, and how does your organization divide these responsibilities?</p>
            </div>
            <div className="bg-primary/5 p-4 rounded-lg border border-primary/10">
              <strong className="block text-primary text-sm uppercase tracking-wide mb-1">Speak-aloud</strong>
              <p className="text-foreground italic">"Start with what teams already use, test with one workflow, and expand only if the evidence supports it."</p>
            </div>
          </div>
        </>
      );
    default: return null;
  }
}
