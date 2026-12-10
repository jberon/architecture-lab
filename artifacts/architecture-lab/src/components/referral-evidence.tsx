import { Link } from "wouter";
import type { Referral, SimulationEvent } from "@/hooks/use-simulation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function ReferralEvidence({ referral, events, onClose }: {
  referral: Referral;
  events: SimulationEvent[];
  onClose: () => void;
}) {
  const history = events.filter(event => event.referralId === referral.id)
    .reverse()
    .sort((a, b) => a.timestamp - b.timestamp);
  const component = referral.status === "dead-letter" ? "dead-letter"
    : referral.status === "delivered" ? "downstream"
    : referral.status === "retrying" ? "worker" : "queue";
  const timestamp = (value: number) => new Date(value).toISOString();

  return (
    <Card id="referral-evidence" aria-label={`Evidence for ${referral.id}`}>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-base break-all">Referral evidence: {referral.id}</CardTitle>
          <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Synthetic browser simulation only. “Delivered” is a local state change, not delivery to a clinical service.
        </p>
      </CardHeader>
      <CardContent className="space-y-5">
        <dl className="grid sm:grid-cols-2 gap-3 text-sm">
          <div><dt className="text-muted-foreground">Current status</dt><dd>{referral.status}</dd></div>
          <div><dt className="text-muted-foreground">Attempts / retries (current cycle)</dt><dd>{referral.attemptCount} / {referral.retryCount}</dd></div>
          <div><dt className="text-muted-foreground">Created (UTC)</dt><dd className="break-all">{timestamp(referral.createdAt)}</dd></div>
          <div><dt className="text-muted-foreground">Updated (UTC)</dt><dd className="break-all">{timestamp(referral.updatedAt)}</dd></div>
          {referral.status === "retrying" && referral.nextRetryAt && <div><dt className="text-muted-foreground">Next retry due (UTC)</dt><dd>{timestamp(referral.nextRetryAt)}</dd></div>}
        </dl>
        <section aria-label="Submitted payload">
          <h3 className="font-semibold mb-2">Submitted synthetic payload</h3>
          <pre className="text-xs bg-muted rounded-lg p-4 overflow-auto">{JSON.stringify({
            patientId: referral.patientId,
            specialty: referral.specialty,
            priority: referral.priority,
            idempotencyKey: referral.idempotencyKey,
          }, null, 2)}</pre>
        </section>
        <section aria-label="Referral event history">
          <h3 className="font-semibold">Timestamped event history</h3>
          <p className="text-xs text-muted-foreground mt-1 mb-3">
            Oldest first · UTC · only retained events for this referral. The browser keeps at most 500 events across all referrals; older history may be missing. This is not an immutable audit log.
          </p>
          {history.length === 0 ? <p className="text-sm text-muted-foreground">No retained events for this referral.</p> : (
            <ol className="space-y-3 max-h-80 overflow-auto">
              {history.map(event => <li key={event.id} className="border-l-2 border-primary/30 pl-3 text-sm">
                <time className="text-xs text-muted-foreground block" dateTime={timestamp(event.timestamp)}>{timestamp(event.timestamp)}</time>
                <strong>{event.action}</strong><p>{event.detail}</p>
              </li>)}
            </ol>
          )}
        </section>
        <nav className="flex flex-wrap gap-4 text-sm text-primary underline" aria-label="Evidence context">
          <Link href={`/architecture?component=${component}`}>Explore this status in the architecture</Link>
          <Link href="/architecture?component=ingress">Inspect payload ingress</Link>
          <Link href="/architecture?component=events">Inspect event-log boundaries</Link>
          <Link href="/guide">Follow the five-minute guide</Link>
        </nav>
      </CardContent>
    </Card>
  );
}