import { Link, useSearch } from "wouter";
import {
  Activity,
  ArrowDownLeft,
  ArrowRight,
  CheckCircle,
  Database,
  FileText,
  Inbox,
  LockKeyhole,
  Network,
  Send,
  Server,
  ShieldCheck,
  TimerReset,
  Workflow,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { CaseBrief } from "@/components/CaseBrief";

const COMPONENTS = [
  {
    id: "ingress",
    title: "Ingress",
    eyebrow: "1 · accept",
    icon: Send,
    iconClass: "bg-primary/10 text-primary",
    summary: "Receives a synthetic referral payload.",
    browser:
      "The Simulation Lab form calls a browser hook. It assigns a synthetic SIM-##### ID, checks the idem_ key, and places a new item in queued state.",
    gap:
      "A production boundary would still need an API gateway, schema validation, authentication, rate limits, and an explicit request/response contract.",
    status: "queued",
    badge: "Browser form",
  },
  {
    id: "queue",
    title: "Queue",
    eyebrow: "2 · buffer",
    icon: Database,
    iconClass: "bg-amber-500/10 text-amber-600",
    summary: "Buffers work before the worker can process it.",
    browser:
      "Referral state and keys are retained in this browser's best-effort localStorage until Reset State or browser storage is cleared. Queued is the demo's visual equivalent of an accepted handoff; no remote queue receives data.",
    gap:
      "ADR-001 uses Azure Service Bus as an illustrative target under an approved Azure landing-zone assumption, with a transactional outbox. Platform and integration owners would still confirm message lock durations, retention, encryption, reconciliation and recovery tests; no broker runs in this lab.",
    status: "queued",
    badge: "localStorage",
  },
  {
    id: "worker",
    title: "Worker",
    eyebrow: "3 · process",
    icon: Workflow,
    iconClass: "bg-emerald-500/10 text-emerald-600",
    summary: "Consumes work and applies retry policy.",
    browser:
      "A one-second browser timer makes one initial attempt plus 3 retries. During an enabled outage, retries use deterministic 2s, 4s, and 8s delays with no jitter; a fourth failed attempt moves the item to dead-letter.",
    gap:
      "Production workers would need concurrency limits, leases, idempotent delivery, graceful shutdown, and a deployable runtime with measurable latency.",
    status: "retrying",
    badge: "1s browser timer",
  },
  {
    id: "downstream",
    title: "Downstream",
    eyebrow: "4 · deliver",
    icon: Network,
    iconClass: "bg-sky-500/10 text-sky-600",
    summary: "Represents the destination adapter.",
    browser:
      "The simulation has no external destination. The outage switch deterministically chooses between a synthetic success (delivered) and a failed attempt (retrying).",
    gap:
      "A production connector would need a partner contract, authentication, timeouts, circuit breaking, response reconciliation, and a tested failure budget.",
    status: "delivered",
    badge: "No network call",
  },
  {
    id: "dead-letter",
    title: "Dead-letter",
    eyebrow: "failure path",
    icon: XCircle,
    iconClass: "bg-destructive/10 text-destructive",
    summary: "Holds work that exceeded retry attempts.",
    browser:
      "After the hook's maximum retry count, an item gets dead-letter status. The Simulation Lab's Redrive action resets it to queued with retryCount 0.",
    gap:
      "A production DLQ would need retention, access controls, alerting, audit history, and an operator-approved redrive path that protects against repeated failures.",
    status: "dead-letter",
    badge: "Max retries",
  },
  {
    id: "events",
    title: "Events",
    eyebrow: "evidence",
    icon: Activity,
    iconClass: "bg-violet-500/10 text-violet-600",
    summary: "Makes each simulated transition inspectable.",
    browser:
      "The local event log records Received, Processing, Delay, Delivered, and Failed entries with synthetic IDs. It is capped at the latest 500 events and has no TTL.",
    gap:
      "Production observability would add correlation IDs, redaction, centralized metrics/logs, dashboards, and alerts without placing sensitive payloads in logs.",
    badge: "Synthetic log",
  },
] as const;

type ComponentId = (typeof COMPONENTS)[number]["id"];
type Status = "queued" | "retrying" | "delivered" | "dead-letter";

const STATUS_LINKS: Array<{ status: Status; label: string; className: string }> = [
  { status: "queued", label: "Queued", className: "text-slate-600 border-slate-300" },
  { status: "retrying", label: "Retrying", className: "text-amber-600 border-amber-300" },
  { status: "delivered", label: "Delivered", className: "text-emerald-600 border-emerald-300" },
  { status: "dead-letter", label: "Dead-letter", className: "text-destructive border-destructive/40" },
];

const FLOW_COMPONENTS: ComponentId[] = ["ingress", "queue", "worker", "downstream"];

function isComponentId(value: string | null): value is ComponentId {
  return COMPONENTS.some((component) => component.id === value);
}

function ComponentIcon({
  icon: Icon,
  className,
}: {
  icon: LucideIcon;
  className?: string;
}) {
  return <Icon className={cn("h-5 w-5", className)} aria-hidden="true" />;
}

export default function Architecture() {
  const queryString = useSearch();
  const requestedComponent = new URLSearchParams(queryString).get("component");
  const activeId = isComponentId(requestedComponent) ? requestedComponent : "ingress";
  const activeComponent =
    COMPONENTS.find((component) => component.id === activeId) ?? COMPONENTS[0];

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8 fade-in">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge variant="secondary" className="font-mono text-[10px]">
              BROWSER-ONLY DEMO
            </Badge>
            <Badge variant="outline" className="font-mono text-[10px]">
              SYNTHETIC DATA
            </Badge>
            <Badge variant="outline" className="font-mono text-[10px]">
              PRODUCTION PROPOSALS ONLY
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">System Architecture</h1>
          <p className="text-muted-foreground mt-2 max-w-3xl">
            Follow a synthetic referral from intake through buffering, processing, delivery, and
            failure handling. Azure is the illustrative target for the enterprise design
            discussion; select a component to see what the browser demonstrates and what a
            production implementation would still need.
          </p>
        </div>
        <Link href="/guide">
          <Button variant="outline" className="shrink-0">
            <FileText className="w-4 h-4 mr-2" aria-hidden="true" />
            Open the demo guide
          </Button>
        </Link>
      </header>

      <CaseBrief />

      <Card className="overflow-hidden border-primary/20 shadow-sm">
        <CardHeader className="border-b border-border bg-primary/5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Workflow className="w-5 h-5 text-primary" aria-hidden="true" />
                Interactive data flow
              </CardTitle>
              <CardDescription className="mt-1">
                Each node is a keyboard-accessible link. The selected node is reflected in the
                <span className="font-mono"> ?component=</span> query.
              </CardDescription>
            </div>
            <Badge variant="outline" className="w-fit font-mono text-[10px]">
              NO EXTERNAL SERVICES
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="relative p-4 sm:p-6">
          <div className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-50" />
          <div className="relative">
            <div className="mb-5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="font-semibold uppercase tracking-wide text-foreground">
                Primary flow
              </span>
              {FLOW_COMPONENTS.map((componentId, index) => {
                const component = COMPONENTS.find((item) => item.id === componentId);
                return (
                  <span key={componentId} className="flex items-center gap-2">
                    {index > 0 && <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span className="rounded border border-border bg-background px-2 py-1 font-mono">
                      {component?.title}
                    </span>
                  </span>
                );
              })}
              <span className="flex items-center gap-2">
                <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="rounded border border-destructive/30 bg-destructive/5 px-2 py-1 font-mono text-destructive">
                  dead-letter
                </span>
              </span>
            </div>

            <div
              aria-label="Synthetic referral architecture components"
              className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3"
            >
              {COMPONENTS.map((component) => {
                const selected = component.id === activeId;
                return (
                  <Link
                    key={component.id}
                    href={`/architecture?component=${component.id}`}
                    aria-current={selected ? "page" : undefined}
                    aria-label={`Inspect ${component.title} architecture component`}
                    className={cn(
                      "group rounded-lg border bg-background p-4 shadow-sm transition-all",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                      selected
                        ? "border-primary bg-primary/5 shadow-md"
                        : "border-border hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md",
                    )}
                  >
                    <article
                      aria-labelledby={`${component.id}-title`}
                      aria-describedby={`${component.id}-summary`}
                      className="h-full"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div
                          className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                            component.iconClass,
                          )}
                        >
                          <ComponentIcon icon={component.icon} />
                        </div>
                        <Badge
                          variant="outline"
                          className="font-mono text-[10px] uppercase tracking-wide"
                        >
                          {component.eyebrow}
                        </Badge>
                      </div>
                      <h3
                        id={`${component.id}-title`}
                        className="mt-4 font-semibold group-hover:text-primary"
                      >
                        {component.title}
                      </h3>
                      <p
                        id={`${component.id}-summary`}
                        className="mt-1 text-sm leading-relaxed text-muted-foreground"
                      >
                        {component.summary}
                      </p>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <Badge variant="secondary" className="font-mono text-[10px]">
                          {component.badge}
                        </Badge>
                        <span className="text-xs font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                          Inspect
                        </span>
                      </div>
                    </article>
                  </Link>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <ArrowRight className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                accepted handoff
              </span>
              <span className="flex items-center gap-2">
                <TimerReset className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                retry with backoff
              </span>
              <span className="flex items-center gap-2">
                <Activity className="h-3.5 w-3.5 text-violet-600" aria-hidden="true" />
                event evidence
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/20">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default" className="font-mono text-[10px]">
              ?component={activeComponent.id}
            </Badge>
            <CardTitle>{activeComponent.title} detail</CardTitle>
          </div>
          <CardDescription>{activeComponent.summary}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
              <div className="mb-2 flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
                <CheckCircle className="h-4 w-4" aria-hidden="true" />
                Browser demonstrates
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {activeComponent.browser}
              </p>
            </div>
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
              <div className="mb-2 flex items-center gap-2 font-semibold text-amber-700 dark:text-amber-400">
                <Server className="h-4 w-4" aria-hidden="true" />
                Proposed production gap
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {activeComponent.gap}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/20">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5 text-primary" aria-hidden="true" />
              What the browser demo actually does
            </CardTitle>
            <Badge variant="outline" className="font-mono text-[10px]">
              OBSERVED LIMITS
            </Badge>
          </div>
          <CardDescription>
            These are demo constraints, not promises about a production API or storage layer.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid grid-cols-1 gap-x-8 gap-y-3 text-sm text-muted-foreground md:grid-cols-2">
            <li>
              <strong className="text-foreground">Best-effort localStorage:</strong> Referrals
              and idempotency keys remain until Reset State or browser storage is cleared;
              localStorage is not durable storage.
            </li>
            <li>
              <strong className="text-foreground">Event history:</strong> The event log retains
              the latest 500 events. There is no TTL.
            </li>
            <li>
              <strong className="text-foreground">Idempotency:</strong> The same key plus the
              same payload prevents a duplicate for an existing referral; changing the payload
              with that key produces a conflict. The demo does not cache HTTP responses.
            </li>
            <li>
              <strong className="text-foreground">Retry timing:</strong> One initial attempt
              plus 3 retries uses deterministic 2/4/8 second delays, with no jitter. Redrive
              resets the attempt count.
            </li>
            <li>
              <strong className="text-foreground">Replay:</strong> Replay repeats the last valid
              submitted payload even when the form has auto-rotated its next key.
            </li>
            <li>
              <strong className="text-foreground">Synthetic identifiers:</strong> Referral IDs
              use <code>SIM-</code> plus 5 digits. Idempotency keys use <code>idem_</code> plus
              1–64 alphanumeric or hyphen characters.
            </li>
          </ul>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" aria-hidden="true" />
              Security boundaries
            </CardTitle>
            <CardDescription>
              The boundary below separates browser evidence from production controls that are
              proposed, not implemented.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
              <div className="mb-2 flex items-center gap-2">
                <Inbox className="h-4 w-4 text-primary" aria-hidden="true" />
                <strong className="text-sm">Browser boundary</strong>
                <Badge variant="outline" className="ml-auto font-mono text-[10px]">
                  OBSERVED
                </Badge>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Synthetic fields stay in local browser state and localStorage. The demo makes no
                network calls, has no live credentials, and does not enforce production access
                controls.
              </p>
            </div>
            <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
              <div className="mb-2 flex items-center gap-2">
                <LockKeyhole className="h-4 w-4 text-amber-600" aria-hidden="true" />
                <strong className="text-sm">Production controls (not implemented)</strong>
                <Badge variant="outline" className="ml-auto border-amber-500/40 font-mono text-[10px] text-amber-700 dark:text-amber-400">
                  PROPOSED · NOT IMPLEMENTED
                </Badge>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Production proposals include gateway authentication and rate limiting, encrypted
                managed queue storage, private worker networking, least-privilege access, and
                log redaction. None of these controls run in this page.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TimerReset className="w-5 h-5 text-amber-500" aria-hidden="true" />
              Resilience behavior
            </CardTitle>
            <CardDescription>
              Use the Simulation Lab controls to produce each synthetic state; this is not a
              production reliability guarantee.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex gap-3">
              <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <p className="text-muted-foreground">
                <strong className="text-foreground">Decoupled flow:</strong> queued work remains
                visible while the browser worker is stopped.
              </p>
            </div>
            <div className="flex gap-3">
              <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
              <p className="text-muted-foreground">
                <strong className="text-foreground">Backoff:</strong> outage failures schedule
                deterministic 2s, 4s, and 8s delays with no jitter instead of dropping the
                synthetic item.
              </p>
            </div>
            <div className="flex gap-3">
              <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-destructive" />
              <p className="text-muted-foreground">
                <strong className="text-foreground">Recovery:</strong> dead-lettered items can be
                redriven after the simulated outage is switched off.
              </p>
            </div>
            <div className="flex gap-3">
              <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
              <p className="text-muted-foreground">
                <strong className="text-foreground">Evidence:</strong> transitions appear in the
                local synthetic event log for inspection.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-amber-500/20">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <Server className="w-5 h-5" aria-hidden="true" />
              Production capacity proposals
            </CardTitle>
            <Badge
              variant="outline"
              className="border-amber-500/40 font-mono text-[10px] text-amber-700 dark:text-amber-400"
            >
              PROPOSED · NOT IMPLEMENTED
            </Badge>
          </div>
          <CardDescription>
            Capacity and operational targets require workload data, load testing, and a deployed
            service. This browser lab makes no throughput or zero-loss claim.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid grid-cols-1 gap-x-8 gap-y-3 text-sm text-muted-foreground md:grid-cols-2">
            <li>
              <strong className="text-foreground">Decoupled throughput:</strong> A production
              queue could absorb bursts while egress is rate-limited to a partner&apos;s measured
              capacity. Throughput targets require load testing; this demo makes no TPS claim.
            </li>
            <li>
              <strong className="text-foreground">Dead-letter operations:</strong> A production
              DLQ could retain exhausted messages for authorized triage and redrive. Durable
              storage, access controls, alerting, reconciliation, and a tested recovery runbook
              remain proposals.
            </li>
          </ul>
        </CardContent>
      </Card>

      <Card className="border-amber-500/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
            <Database className="w-5 h-5" aria-hidden="true" />
            Compare synthetic states
          </CardTitle>
          <CardDescription>
            These links filter the Simulation Lab view; they do not call a server or alter
            simulation state.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {STATUS_LINKS.map(({ status, label, className }) => (
              <Link
                key={status}
                href={`/lab?status=${status}`}
                className={cn(
                  "rounded-md border bg-background px-3 py-2 text-center text-sm font-medium transition-colors",
                  "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                  className,
                )}
              >
                {label}
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-center sm:flex-row sm:text-left">
        <p className="text-sm text-muted-foreground">
          Want to run the flow yourself? Start with the happy path, then introduce an outage.
        </p>
        <Link href="/guide">
          <Button>
            Read the interactive guide
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
