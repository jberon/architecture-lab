import { useState } from "react";
import { Link, useSearch } from "wouter";
import { ReferralEvidence } from "@/components/referral-evidence";
import {
  Activity,
  AlertTriangle,
  Database,
  RefreshCcw,
  Send,
} from "lucide-react";
import {
  useSimulation,
  ReferralPriority,
  ReferralStatus,
} from "@/hooks/use-simulation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn, formatDate } from "@/lib/utils";
import { type ReferralPayload } from "@/hooks/simulation-state";

const SPECIALTIES = [
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "Oncology",
  "Primary Care",
];
const PRIORITIES: ReferralPriority[] = ["routine", "urgent", "stat"];

export default function Lab() {
  const {
    state,
    storageError,
    submitReferral,
    toggleOutage,
    toggleWorker,
    redrive,
    resetSimulation,
  } = useSimulation();

  const [patientId, setPatientId] = useState("SIM-84920");
  const [lastSubmission, setLastSubmission] = useState<ReferralPayload>();
  const [specialty, setSpecialty] = useState(SPECIALTIES[0]);
  const [priority, setPriority] = useState<ReferralPriority>("routine");
  const [idempotencyKey, setIdempotencyKey] = useState(`idem_${Date.now()}`);
  const search = useSearch();
  const requestedStatus = new URLSearchParams(search).get("status");
  const validStatuses: ReferralStatus[] = [
    "queued",
    "retrying",
    "delivered",
    "dead-letter",
  ];
  const [statusFilter, setStatusFilter] = useState<ReferralStatus | "all">(
    validStatuses.includes(requestedStatus as ReferralStatus)
      ? (requestedStatus as ReferralStatus)
      : "all",
  );
  const [selectedReferralId, setSelectedReferralId] = useState<string | null>(
    null,
  );
  const visibleReferrals = state.referrals.filter(
    (ref) => statusFilter === "all" || ref.status === statusFilter,
  );
  const selectedReferral = state.referrals.find(
    (ref) => ref.id === selectedReferralId,
  );

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { patientId, specialty, priority, idempotencyKey };
    if (submitReferral(payload)) {
      setLastSubmission(payload);
      setIdempotencyKey(`idem_${crypto.randomUUID()}`);
    }
  };

  const getStatusBadge = (status: ReferralStatus) => {
    switch (status) {
      case "delivered":
        return (
          <Badge
            variant="default"
            className="bg-emerald-500 hover:bg-emerald-600"
          >
            Delivered
          </Badge>
        );
      case "queued":
        return <Badge variant="secondary">Queued</Badge>;
      case "retrying":
        return (
          <Badge variant="outline" className="text-amber-500 border-amber-500">
            Retrying
          </Badge>
        );
      case "dead-letter":
        return <Badge variant="destructive">Dead Letter</Badge>;
    }
  };

  const handleReset = () => {
    if (
      window.confirm("Are you sure you want to reset the entire simulation state?")
    ) {
      resetSimulation();
      setLastSubmission(undefined);
      setSelectedReferralId(null);
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Referral Integration Lab
          </h1>
          <p className="text-muted-foreground mt-1">
            Simulate a fault-tolerant async routing architecture.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RefreshCcw className="w-4 h-4 mr-2" />
            Reset State
          </Button>
        </div>
      </div>

      <div className="rounded-lg border p-4 text-sm space-y-2">
        <p>
          Browser-only educational simulation. Use synthetic IDs only, never
          real patient data. Best-effort local storage retains referrals and
          keys until reset or browser clearing; there is no expiry or cached
          HTTP response. Only the latest 500 events are kept. No external
          delivery, durable storage or production readiness is demonstrated.
        </p>
        <nav
          className="flex flex-wrap gap-4 text-primary underline"
          aria-label="Explore the lab"
        >
          <Link href="/architecture">Explore architecture components</Link>
          <Link href="/guide">Five-minute guide</Link>
        </nav>
      </div>
      {storageError && (
        <p role="alert" className="text-sm text-destructive">
          {storageError}
        </p>
      )}
      {state.notice && (
        <p role="status" className="text-sm break-words">
          {state.notice}
        </p>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card border-l-4 border-l-emerald-500 border-y border-r border-border rounded-r-xl p-4 shadow-sm">
          <div className="text-sm text-muted-foreground font-medium mb-1">
            Processed Referrals
          </div>
          <div className="text-3xl font-mono text-foreground">
            {state.metrics.totalProcessed}
          </div>
        </div>
        <div className="bg-card border-l-4 border-l-destructive border-y border-r border-border rounded-r-xl p-4 shadow-sm">
          <div className="text-sm text-muted-foreground font-medium mb-1">
            Dead-Lettered
          </div>
          <div className="text-3xl font-mono text-foreground">
            {state.metrics.totalFailed}
          </div>
        </div>
        <div className="bg-card border-l-4 border-l-amber-500 border-y border-r border-border rounded-r-xl p-4 shadow-sm">
          <div className="text-sm text-muted-foreground font-medium mb-1">
            Duplicates Prevented
          </div>
          <div className="text-3xl font-mono text-foreground">
            {state.metrics.totalDuplicates}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls & Input Column */}
        <div className="space-y-6">
          <Card className="border-primary/20 shadow-sm">
            <CardHeader className="bg-primary/5 border-b border-border pb-4">
              <div className="flex items-center gap-2 text-primary font-semibold">
                <AlertTriangle className="w-5 h-5" />
                Chaos Engineering
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">
                    Simulate Downstream Outage
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Forces queue to backoff
                  </p>
                </div>
                <Switch
                  aria-label="Simulate Downstream Outage"
                  checked={state.isOutage}
                  onCheckedChange={toggleOutage}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Queue Worker Process</Label>
                  <p className="text-sm text-muted-foreground">
                    Toggle consumer polling
                  </p>
                </div>
                <Switch
                  aria-label="Queue Worker Process"
                  checked={state.queueWorkerRunning}
                  onCheckedChange={toggleWorker}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="w-5 h-5" /> Simulated Ingress
              </CardTitle>
              <CardDescription>
                Inject a synthetic referral payload
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleManualSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="patient">Patient ID</Label>
                  <Input
                    id="patient"
                    value={patientId}
                    onChange={(e) => setPatientId(e.target.value)}
                    pattern="SIM-[0-9]{5}"
                    title="Synthetic ID only: SIM- followed by five digits"
                    maxLength={9}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Synthetic format: SIM-12345. No real patient identifiers.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="specialty">Specialty</Label>
                    <NativeSelect
                      id="specialty"
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                    >
                      {SPECIALTIES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </NativeSelect>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority</Label>
                    <NativeSelect
                      id="priority"
                      value={priority}
                      onChange={(e) =>
                        setPriority(e.target.value as ReferralPriority)
                      }
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </NativeSelect>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="idemKey">
                    Idempotency Key (Duplicate check)
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="idemKey"
                      value={idempotencyKey}
                      onChange={(e) => setIdempotencyKey(e.target.value)}
                      pattern="idem_[A-Za-z0-9\-]{1,64}"
                      title="idem_ followed by 1–64 letters, digits or hyphens; no spaces"
                      maxLength={69}
                      required
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setIdempotencyKey(`idem_${crypto.randomUUID()}`)
                      }
                    >
                      Rotate
                    </Button>
                  </div>
                </div>
                <Button type="submit" className="w-full">
                  Submit synthetic referral
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  disabled={!lastSubmission}
                  onClick={() =>
                    lastSubmission && submitReferral(lastSubmission)
                  }
                >
                  Replay last submission
                </Button>
                {lastSubmission && (
                  <p className="text-xs text-muted-foreground break-all">
                    Replay uses the saved payload and key{" "}
                    {lastSubmission.idempotencyKey}, not the rotated form key.
                    To demonstrate a conflict, copy this key into the form,
                    change priority, and submit.
                  </p>
                )}
              </form>
            </CardContent>
          </Card>
        </div>

        {/* State Display Column */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="flex flex-col h-[400px]">
            <CardHeader className="pb-3 border-b border-border shrink-0">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Database className="w-5 h-5" />
                    Referral State Table
                  </CardTitle>
                  <CardDescription>
                    Browser-local simulation state · attempts per delivery
                    cycle
                  </CardDescription>
                </div>
                <Badge variant="outline" className="font-mono">
                  Rows: {visibleReferrals.length} / {state.referrals.length}
                </Badge>
              </div>
              <div className="flex items-center gap-3 pt-3">
                <Label htmlFor="referral-status-filter">
                  Filter by status
                </Label>
                <NativeSelect
                  id="referral-status-filter"
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(
                      event.target.value as ReferralStatus | "all",
                    )
                  }
                >
                  <option value="all">All statuses</option>
                  {validStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status} (
                      {
                        state.referrals.filter((ref) => ref.status === status)
                          .length
                      }
                      )
                    </option>
                  ))}
                </NativeSelect>
              </div>
            </CardHeader>
            <ScrollArea className="flex-1">
              <Table>
                <TableHeader className="sticky top-0 bg-card z-10">
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Attempts / retries</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleReferrals.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={5}
                        className="text-center h-24 text-muted-foreground"
                      >
                        {state.referrals.length === 0
                          ? "No referrals yet. Submit a synthetic referral to inspect its evidence."
                          : "No referrals match this status. Choose another status or All statuses."}
                      </TableCell>
                    </TableRow>
                  ) : (
                    visibleReferrals.map((ref) => (
                      <TableRow key={ref.id}>
                        <TableCell className="font-mono text-xs">
                          {ref.id}
                        </TableCell>
                        <TableCell>{getStatusBadge(ref.status)}</TableCell>
                        <TableCell className="capitalize">
                          {ref.priority}
                        </TableCell>
                        <TableCell>
                          {ref.attemptCount} / {ref.retryCount}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="ghost"
                            aria-label={`Inspect ${ref.id}`}
                            aria-pressed={selectedReferralId === ref.id}
                            onClick={() => setSelectedReferralId(ref.id)}
                          >
                            Inspect
                          </Button>
                          {ref.status === "dead-letter" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => redrive(ref.id)}
                            >
                              Redrive
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </Card>

          {selectedReferral && (
            <ReferralEvidence
              referral={selectedReferral}
              events={state.events}
              onClose={() => setSelectedReferralId(null)}
            />
          )}

          <Card className="flex flex-col h-[300px]">
            <CardHeader className="pb-3 border-b border-border shrink-0 bg-slate-900 text-slate-100 rounded-t-xl">
              <CardTitle className="flex items-center gap-2 text-sm font-mono text-slate-100">
                <Activity className="w-4 h-4 text-emerald-400" />
                system_event_log.tail
              </CardTitle>
            </CardHeader>
            <div className="flex-1 overflow-auto bg-slate-950 p-4 font-mono text-xs">
              {state.events.length === 0 ? (
                <div className="text-slate-500 italic">
                  Waiting for events...
                </div>
              ) : (
                <div className="space-y-2">
                  {state.events.map((ev) => (
                    <div
                      key={ev.id}
                      className="flex gap-4 items-start break-all"
                    >
                      <span className="text-slate-500 shrink-0">
                        [{formatDate(ev.timestamp)}]
                      </span>
                      <span
                        className={cn(
                          "font-semibold w-24 shrink-0",
                          ev.type === "error"
                            ? "text-red-400"
                            : ev.type === "warning"
                              ? "text-amber-400"
                              : ev.type === "success"
                                ? "text-emerald-400"
                                : "text-blue-400",
                        )}
                      >
                        {ev.action}
                      </span>
                      <span className="text-slate-300">
                        {ev.referralId !== "System" && (
                          <span className="text-slate-400 mr-2">
                            [{ev.referralId}]
                          </span>
                        )}
                        {ev.detail}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}