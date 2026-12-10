import { useEffect } from "react";
import { Link } from "wouter";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Code2,
  Database,
  GitBranch,
  HardDrive,
  KeyRound,
  Layers3,
  LockKeyhole,
  Network,
  Server,
  ShieldCheck,
  TestTube2,
  TimerReset,
  Waypoints,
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

const PAGE_TITLE = "About · Architecture Lab";
const PAGE_DESCRIPTION =
  "Technical notes for the browser-only Architecture Lab: its frontend stack, deterministic simulation, persistence boundary, and proposed production design.";

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1 border-b border-border pb-3 last:border-0 last:pb-0 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="font-medium text-foreground">{label}</dt>
      <dd className="text-muted-foreground">{children}</dd>
    </div>
  );
}

function StatusPanel({
  icon: Icon,
  title,
  children,
  tone,
}: {
  icon: LucideIcon;
  title: string;
  children: React.ReactNode;
  tone: "green" | "amber";
}) {
  return (
    <div
      className={cn(
        "rounded-lg border p-4",
        tone === "green"
          ? "border-emerald-500/20 bg-emerald-500/5"
          : "border-amber-500/20 bg-amber-500/5",
      )}
    >
      <div
        className={cn(
          "mb-2 flex items-center gap-2 font-semibold",
          tone === "green"
            ? "text-emerald-700 dark:text-emerald-400"
            : "text-amber-700 dark:text-amber-400",
        )}
      >
        <Icon className="h-4 w-4" aria-hidden="true" />
        {title}
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground">{children}</p>
    </div>
  );
}

export default function About() {
  useEffect(() => {
    const previousTitle = document.title;
    const description = document.querySelector('meta[name="description"]');
    const previousDescription = description?.getAttribute("content") ?? null;

    document.title = PAGE_TITLE;
    description?.setAttribute("content", PAGE_DESCRIPTION);

    return () => {
      document.title = previousTitle;
      if (description && previousDescription !== null) {
        description.setAttribute("content", previousDescription);
      }
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-6 fade-in md:p-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="font-mono text-[10px]">
              IMPLEMENTATION NOTES
            </Badge>
            <Badge variant="outline" className="font-mono text-[10px]">
              BROWSER-ONLY
            </Badge>
            <Badge variant="outline" className="font-mono text-[10px]">
              SYNTHETIC DATA
            </Badge>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">
            About Architecture Lab
          </h1>
          <p className="mt-2 max-w-3xl text-muted-foreground">
            A precise map of what this portfolio demo runs today, what it stores,
            and which production controls remain proposals. It is written for a
            technical reader who should not have to infer capabilities from the
            UI.
          </p>
        </div>
        <Link href="/">
          <Button variant="outline" className="shrink-0">
            Open Simulation Lab
            <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
          </Button>
        </Link>
      </header>

      <Card className="border-primary/20 shadow-sm">
        <CardHeader className="border-b border-border bg-primary/5">
          <CardTitle className="flex items-center gap-2">
            <Layers3 className="h-5 w-5 text-primary" aria-hidden="true" />
            Current implementation at a glance
          </CardTitle>
          <CardDescription>
            Plain-language status before the deeper technical specification.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 p-5 md:grid-cols-2">
          <StatusPanel icon={CheckCircle2} title="Implemented in this lab" tone="green">
            A Vite-built React page, client-side Wouter routes, a deterministic
            reducer-backed referral state machine, a one-second simulated worker,
            local event evidence, and best-effort browser persistence.
          </StatusPanel>
          <StatusPanel icon={AlertTriangle} title="Not implemented here" tone="amber">
            There is no referral API call, remote queue, downstream connector,
            durable server database, authentication, operator RBAC, alerting,
            encrypted persistence, or clinical integration. The API workspace is
            scaffolding, not the lab&apos;s data plane.
          </StatusPanel>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-primary" aria-hidden="true" />
            Frontend stack
          </CardTitle>
          <CardDescription>
            Versions below are the packages resolved in pnpm-lock.yaml, not
            inferred from package ranges.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="space-y-3 text-sm">
            <DetailRow label="Runtime and build">
              React <code>19.1.0</code> and React DOM <code>19.1.0</code> are
              bundled by Vite <code>7.3.6</code>; TypeScript resolves to{" "}
              <code>5.9.3</code>. The source is under{" "}
              <code>artifacts/architecture-lab/src</code>.
            </DetailRow>
            <DetailRow label="Routing">
              Wouter <code>3.11.0</code> owns the client-side routes. The shell
              renders the desktop sidebar and the mobile navigation; route
              changes do not reload a server page.
            </DetailRow>
            <DetailRow label="UI and styling">
              Tailwind CSS <code>4.3.3</code> with{" "}
              <code>@tailwindcss/vite 4.3.3</code> supplies the CSS-first theme.
              Existing shadcn-style components wrap Radix primitives, and
              Lucide React <code>0.545.0</code> supplies the icons.
            </DetailRow>
            <DetailRow label="State and data">
              The simulation uses React <code>useReducer</code>, effects, and
              callbacks in <code>useSimulation</code>. TanStack React Query{" "}
              <code>5.102.8</code> is mounted as an application provider, but no
              query hook or remote request is used by the current lab.
            </DetailRow>
            <DetailRow label="Runtime boundary">
              The page is browser code. Its timer, generated IDs, reducer, event
              log, and localStorage access all run in the user&apos;s tab; there is
              no server-rendered or server-backed referral state.
            </DetailRow>
          </dl>
        </CardContent>
      </Card>

      <Card className="overflow-hidden border-primary/20">
        <CardHeader className="border-b border-border bg-primary/5">
          <CardTitle className="flex items-center gap-2">
            <Waypoints className="h-5 w-5 text-primary" aria-hidden="true" />
            Data flow and state machine
          </CardTitle>
          <CardDescription>
            Every transition is an immutable reducer action. Time and generated
            IDs are supplied by the hook, so reducer tests can use deterministic
            values.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5 p-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {["form", "validate", "queued", "worker tick", "delivered / retrying / dead-letter"].map(
              (step, index, steps) => (
                <span key={step} className="flex items-center gap-2">
                  <span className="rounded border border-border bg-background px-2 py-1 font-mono">
                    {step}
                  </span>
                  {index < steps.length - 1 && (
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </span>
              ),
            )}
          </div>
          <dl className="space-y-3 text-sm">
            <DetailRow label="Submit">
              The form sends <code>patientId</code>, specialty, priority, and
              idempotency key to <code>submitReferral</code>. Validation accepts
              only the synthetic formats listed below. A new item receives{" "}
              <code>ref_&lt;generated id&gt;</code>, starts as{" "}
              <code>queued</code>, and records a <code>Received</code> event.
            </DetailRow>
            <DetailRow label="Worker">
              While the worker switch is on, a <code>setInterval</code> ticks
              every 1,000 ms. Pausing the worker stops ticks without dropping
              queued work. A healthy item gets one simulated processing attempt
              and becomes <code>delivered</code>; no downstream network request
              is made.
            </DetailRow>
            <DetailRow label="Outage path">
              With the outage switch on, attempt 1 fails and schedules retry 1
              after 2 seconds, attempt 2 after 4 seconds, and attempt 3 after 8
              seconds. Attempt 4 is the final failed attempt, so the item becomes{" "}
              <code>dead-letter</code>. There is no jitter, max-age expiry, or
              random failure.
            </DetailRow>
            <DetailRow label="Redrive">
              Redrive is available only for a dead-letter item. It sets status
              back to <code>queued</code>, removes <code>nextRetryAt</code>, and
              resets <code>attemptCount</code> and <code>retryCount</code> to
              zero. After the outage is turned off, the next worker attempt can
              deliver it.
            </DetailRow>
            <DetailRow label="Evidence">
              The event log records received, processing, delay, delivered,
              failed, duplicate, conflict, configuration, and redrive
              transitions. Newest events are shown first and the reducer keeps
              only the latest 500 events.
            </DetailRow>
          </dl>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-primary" aria-hidden="true" />
              Idempotency and synthetic data rules
            </CardTitle>
            <CardDescription>
              These are the rules enforced by the browser reducer, not a
              production API contract.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <strong className="text-foreground">Patient ID:</strong>{" "}
                <code>SIM-</code> followed by exactly five digits, such as{" "}
                <code>SIM-12345</code>. Real patient identifiers and arbitrary
                specialties are rejected.
              </li>
              <li>
                <strong className="text-foreground">Payload choices:</strong>{" "}
                specialty must be Cardiology, Neurology, Orthopedics, Oncology,
                or Primary Care; priority must be routine, urgent, or stat.
              </li>
              <li>
                <strong className="text-foreground">Key format:</strong>{" "}
                <code>idem_</code> plus 1–64 ASCII letters, digits, or hyphens.
                A key is compared against retained referrals in this browser.
              </li>
              <li>
                <strong className="text-foreground">Same key, same data:</strong>{" "}
                the existing referral is named in a notice and a
                duplicate-prevented event; no new row is created and no HTTP
                response is cached.
              </li>
              <li>
                <strong className="text-foreground">Same key, changed data:</strong>{" "}
                the reducer reports a payload conflict and does not increment the
                duplicate metric. It does not overwrite the original payload.
              </li>
              <li>
                <strong className="text-foreground">TTL:</strong> the lab has no
                idempotency TTL. Keys persist with the saved simulation until
                Reset State or browser storage is cleared. The proposed
                production design assumes 24-hour retention only.
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HardDrive className="h-5 w-5 text-primary" aria-hidden="true" />
              Persistence, recovery, and limits
            </CardTitle>
            <CardDescription>
              Best-effort localStorage is useful for a walkthrough, not durable
              acceptance of work.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              <DetailRow label="Storage key">
                <code>architecture-lab-simulation-v2</code>. The versioned JSON
                value contains <code>referrals</code>, <code>events</code>,{" "}
                <code>isOutage</code>, <code>queueWorkerRunning</code>,{" "}
                <code>metrics</code>, and an optional <code>notice</code>. The
                version is encoded in the key name; there is no separate{" "}
                <code>schemaVersion</code> field in the snapshot.
              </DetailRow>
              <DetailRow label="Referral record">
                Payload fields, generated <code>id</code>, status,{" "}
                <code>createdAt</code>, <code>updatedAt</code>,{" "}
                <code>attemptCount</code>, <code>retryCount</code>, and optional{" "}
                <code>nextRetryAt</code>.
              </DetailRow>
              <DetailRow label="Read recovery">
                Parse errors, blocked reads, or invalid saved shapes start a
                clean state and expose a notice. The initializer validates
                payload formats, statuses, numeric counters, and event basics.
              </DetailRow>
              <DetailRow label="Write recovery">
                Each state change attempts a complete JSON write. Security or
                quota failures keep the simulation usable in memory and show an
                alert; a later successful write clears that storage warning.
              </DetailRow>
              <DetailRow label="Multiple tabs">
                There is no storage-event listener, lock, merge, or conflict
                resolution. Tabs do not coordinate their reducer state, so
                concurrent writes can diverge and a later write can overwrite an
                earlier snapshot.
              </DetailRow>
              <DetailRow label="Capacity">
                The event log is capped at 500 entries, but referrals have no
                application count cap. Browser quota, clearing site data, private
                browsing rules, and origin changes can remove or reject the
                snapshot; there is no TTL or backup.
              </DetailRow>
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LockKeyhole className="h-5 w-5 text-primary" aria-hidden="true" />
            Security and privacy boundary
          </CardTitle>
          <CardDescription>
            Synthetic input is a safety rule for this demo, not a compliance
            certification.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 text-sm md:grid-cols-2">
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              What the current page does
            </h3>
            <p className="leading-relaxed text-muted-foreground">
              It constrains accepted identifiers to synthetic formats, keeps
              state in the current origin&apos;s browser storage, and makes no
              referral or clinical network call. There are no live credentials,
              access-control checks, encrypted storage guarantees, or raw-PHI
              handling controls in this page.
            </p>
          </div>
          <div className="space-y-3">
            <h3 className="flex items-center gap-2 font-semibold">
              <XCircle className="h-4 w-4 text-amber-600" aria-hidden="true" />
              Practical limits
            </h3>
            <p className="leading-relaxed text-muted-foreground">
              localStorage is readable by same-origin page scripts and is not a
              secure vault. Do not enter real patient data. The demo has no
              authentication, authorization, audit retention, redaction,
              backup/restore, or cross-tab isolation.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-sky-500/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5 text-sky-600" aria-hidden="true" />
            Browser lab versus shared API scaffold
          </CardTitle>
          <CardDescription>
            A server workspace exists in the repository, but it is not wired to
            this page.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/5 p-4">
            <h3 className="mb-2 flex items-center gap-2 font-semibold text-emerald-700 dark:text-emerald-400">
              <Database className="h-4 w-4" aria-hidden="true" />
              Active frontend path
            </h3>
            <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
              <li>
                <code>useSimulation</code> dispatches directly to the reducer.
              </li>
              <li>
                No frontend file imports <code>@workspace/api-client-react</code>{" "}
                and the lab does not call <code>fetch</code>.
              </li>
              <li>
                The queue, worker, downstream outcome, DLQ, metrics, and event
                evidence are all synthetic in the tab.
              </li>
            </ul>
          </div>
          <div className="rounded-lg border border-sky-500/20 bg-sky-500/5 p-4">
            <h3 className="mb-2 flex items-center gap-2 font-semibold text-sky-700 dark:text-sky-400">
              <Network className="h-4 w-4" aria-hidden="true" />
              Repository scaffold, currently unused
            </h3>
            <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
              <li>
                <code>artifacts/api-server</code> is an Express{" "}
                <code>5.2.1</code> service exposing only{" "}
                <code>GET /api/healthz</code>.
              </li>
              <li>
                OpenAPI <code>3.1.0</code>, generated Zod types, and a generated
                React API client describe that health check only.
              </li>
              <li>
                <code>lib/db</code> has an empty schema and a Drizzle
                node-postgres pool that requires <code>DATABASE_URL</code> if
                imported; it is not the lab&apos;s referral store.
              </li>
            </ul>
          </div>
        </CardContent>
      </Card>

      <Card className="border-amber-500/20">
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="flex items-center gap-2 text-amber-700 dark:text-amber-400">
              <GitBranch className="h-5 w-5" aria-hidden="true" />
              Proposed production architecture
            </CardTitle>
            <Badge
              variant="outline"
              className="border-amber-500/40 font-mono text-[10px] text-amber-700 dark:text-amber-400"
            >
              PROPOSED · NOT IMPLEMENTED
            </Badge>
          </div>
          <CardDescription>
            These decisions are documented in the ADR page and are not claims
            about a deployed clinical system.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {[
              "authenticated ingress",
              "durable DB + outbox",
              "Azure Service Bus",
              "worker",
              "partner adapter",
              "DLQ + operator redrive",
            ].map((step, index, steps) => (
              <span key={step} className="flex items-center gap-2">
                <span className="rounded border border-amber-500/30 bg-amber-500/5 px-2 py-1 font-mono">
                  {step}
                </span>
                {index < steps.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </span>
            ))}
          </div>
          <div className="grid gap-4 text-sm md:grid-cols-2">
            <div className="space-y-2">
              <h3 className="flex items-center gap-2 font-semibold">
                <TimerReset className="h-4 w-4 text-amber-600" aria-hidden="true" />
                Reliability semantics
              </h3>
              <p className="leading-relaxed text-muted-foreground">
                ADR-001 uses Azure Service Bus as an illustrative target under an approved Azure landing-zone assumption,
                with a transactional outbox and at-least-once delivery. The
                production design must tolerate duplicates and reordering,
                reconcile ambiguous partner outcomes, and retain a DLQ rather
                than silently discard work.
              </p>
            </div>
            <div className="space-y-2">
              <h3 className="flex items-center gap-2 font-semibold">
                <KeyRound className="h-4 w-4 text-amber-600" aria-hidden="true" />
                Proposed controls
              </h3>
              <p className="leading-relaxed text-muted-foreground">
                ADR-002 proposes atomic persistence of the idempotency key,
                payload hash, response, referral, and outbox record with a
                24-hour production retention window. ADR-003 proposes
                authorized redrive, alerting, audit, and expiry escalation.
                Authentication, least privilege, redacted telemetry, encryption,
                backups, restore drills, and partner contract tests still need
                implementation and approval.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TestTube2 className="h-5 w-5 text-primary" aria-hidden="true" />
              Tests in the current files
            </CardTitle>
            <CardDescription>
              Focused tests exercise behavior without a browser automation
              runner.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              <code>simulation-state.test.ts</code> covers synthetic validation,
              duplicate versus conflict semantics, four-attempt outage behavior,
              2/4/8-second retry scheduling, redrive recovery, pause/reset,
              immutability, and the 500-event cap.
            </p>
            <p>
              <code>use-simulation.test.ts</code> covers the versioned storage
              key, clean startup, invalid or blocked reads, quota/security write
              failures, recovery after a write succeeds, and restore behavior.
            </p>
            <p>
              The test command uses Node&apos;s test runner, JSDOM, and
              Testing Library&apos;s React hook renderer:
            </p>
            <code className="block rounded-md bg-muted px-3 py-2 font-mono text-xs text-foreground">
              pnpm --filter @workspace/architecture-lab test
            </code>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock3 className="h-5 w-5 text-primary" aria-hidden="true" />
              Developer commands
            </CardTitle>
            <CardDescription>
              Commands come from the current workspace package scripts.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <dl className="space-y-3">
              <DetailRow label="Develop">
                <code>pnpm --filter @workspace/architecture-lab dev</code>{" "}
                starts Vite with the package&apos;s configured host and port.
              </DetailRow>
              <DetailRow label="Verify">
                <code>pnpm --filter @workspace/architecture-lab typecheck</code>{" "}
                runs TypeScript without emitting files.
              </DetailRow>
              <DetailRow label="Build">
                <code>pnpm --filter @workspace/architecture-lab build</code>{" "}
                creates the Vite production bundle.
              </DetailRow>
              <DetailRow label="Workspace">
                <code>pnpm typecheck</code> and <code>pnpm build</code> run the
                root workspace checks/build. The API scaffold additionally has
                <code>pnpm --filter @workspace/api-server typecheck</code>,
                <code>build</code>, and <code>start</code> scripts.
              </DetailRow>
            </dl>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-center sm:flex-row sm:text-left">
        <p className="text-sm text-muted-foreground">
          Want the visual walkthrough? Start with the architecture flow, then
          run the five-minute simulation.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/architecture">
            <Button variant="outline">
              Architecture
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
          <Link href="/guide">
            <Button>
              Interactive Guide
              <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}