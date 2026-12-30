import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Inbox, Search, type LucideIcon } from "lucide-react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type Tone = "neutral" | "brand" | "teal" | "success" | "warning" | "danger";

const TONE: Record<Tone, string> = {
  neutral: "bg-muted text-muted-foreground",
  brand: "bg-brand-soft text-brand",
  teal: "bg-teal-soft text-teal-ink",
  success: "bg-success-soft text-success-ink",
  warning: "bg-warning-soft text-warning-ink",
  danger: "bg-danger-soft text-danger-ink",
};

const STATUS_TONE: Record<string, Tone> = {
  Verified: "success", Approved: "success", Open: "success", Selected: "success", Accepted: "success", Completed: "success",
  Resolved: "success", Active: "success", Reviewed: "success", Published: "success", Present: "success", Free: "success",
  Pending: "warning", "Pending Review": "warning", "Needs Clarification": "warning", "Clarification Requested": "warning",
  "More Information Required": "warning", Waitlisted: "warning", Queried: "warning", Delayed: "warning",
  "Closure Requested": "warning", "In Progress": "brand", "Under Review": "brand", Submitted: "brand", Reported: "brand",
  Uploaded: "brand", Shortlisted: "teal", Subsidised: "teal", Rejected: "danger", "Not Selected": "danger",
  Dropped: "danger", Returned: "warning", Withdrawn: "neutral", Absent: "danger", Deactivated: "danger",
};

export const toneFor = (status: string): Tone => STATUS_TONE[status] ?? "neutral";

export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium", TONE[tone], className)}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return <Badge tone={toneFor(status)}>{status}</Badge>;
}

export function DemoTag({ children = "Demo data" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-warning/50 bg-warning-soft px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-warning-ink">
      {children}
    </span>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold text-foreground sm:text-[28px]">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function StatCard({ label, value, icon: Icon, tone = "brand", hint, onClick }: {
  label: string; value: ReactNode; icon: LucideIcon; tone?: Tone; hint?: string; onClick?: () => void;
}) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-3">
        <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
        <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", TONE[tone])}>
          <Icon className="size-[18px]" />
        </span>
      </div>
      <p className="mt-3 text-3xl font-semibold tabular-nums text-foreground">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </>
  );
  if (!onClick) return <div className="panel p-5">{body}</div>;
  return (
    <button type="button" onClick={onClick}
      className="panel p-5 text-left transition-all hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
      {body}
    </button>
  );
}

export function Panel({ title, description, actions, children, className }: {
  title?: string; description?: string; actions?: ReactNode; children: ReactNode; className?: string;
}) {
  return (
    <section className={cn("panel p-5 sm:p-6", className)}>
      {title || actions ? (
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            {title ? <h2 className="text-base font-semibold text-foreground">{title}</h2> : null}
            {description ? <p className="mt-0.5 text-sm text-muted-foreground">{description}</p> : null}
          </div>
          {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, text, action }: {
  icon?: LucideIcon; title: string; text?: string; action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-muted/40 px-6 py-10 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-card text-muted-foreground shadow-card">
        <Icon className="size-5" />
      </span>
      <p className="mt-3 text-sm font-semibold text-foreground">{title}</p>
      {text ? <p className="mt-1 max-w-sm text-sm text-muted-foreground">{text}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function KV({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 break-words text-sm text-foreground">{children}</dd>
    </div>
  );
}

export function ProgressBar({ value, tone = "brand" }: { value: number; tone?: "brand" | "teal" | "success" }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const bar = { brand: "bg-brand", teal: "bg-teal", success: "bg-success" }[tone];
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn("h-full rounded-full transition-all duration-500", bar)} style={{ width: `${v}%` }} />
    </div>
  );
}

export function Confirm({ trigger, title, description, confirmLabel = "Confirm", destructive, onConfirm }: {
  trigger: ReactNode; title: string; description: string; confirmLabel?: string; destructive?: boolean; onConfirm: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}
            className={destructive ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : undefined}>
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function Modal({ open, onOpenChange, title, description, children, footer, wide }: {
  open: boolean; onOpenChange: (open: boolean) => void; title: string; description?: string; children: ReactNode;
  footer?: ReactNode; wide?: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("max-h-[90vh] overflow-y-auto rounded-2xl", wide ? "sm:max-w-3xl" : "sm:max-w-lg")}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className={description ? undefined : "sr-only"}>{description ?? title}</DialogDescription>
        </DialogHeader>
        {children}
        {footer ? <DialogFooter className="gap-2">{footer}</DialogFooter> : null}
      </DialogContent>
    </Dialog>
  );
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground">Page {page} of {pages}</p>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          <ChevronLeft /> Previous
        </Button>
        <Button variant="outline" size="sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Next <ChevronRight />
        </Button>
      </div>
    </nav>
  );
}

export interface Column<T> {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
}

/** Searchable, paginated table that becomes stacked cards on phones. */
export function DataTable<T>({ rows, columns, rowKey, search, pageSize = 8, emptyTitle = "Nothing here yet", emptyText, toolbar, searchLabel = "Search" }: {
  rows: T[]; columns: Column<T>[]; rowKey: (row: T) => string; search?: (row: T) => string; pageSize?: number;
  emptyTitle?: string; emptyText?: string; toolbar?: ReactNode; searchLabel?: string;
}) {
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const needle = q.trim().toLowerCase();
  const filtered = search && needle ? rows.filter((r) => search(r).toLowerCase().includes(needle)) : rows;
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const slice = filtered.slice((current - 1) * pageSize, current * pageSize);

  return (
    <div>
      {search || toolbar ? (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          {search ? (
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} aria-label={searchLabel} placeholder={`${searchLabel}…`} className="h-10 rounded-xl bg-card pl-9"
                onChange={(e) => { setQ(e.target.value); setPage(1); }} />
            </div>
          ) : <span />}
          {toolbar ? <div className="flex flex-wrap items-end gap-2">{toolbar}</div> : null}
        </div>
      ) : null}

      {slice.length === 0 ? (
        <EmptyState title={needle ? "No matches found" : emptyTitle}
          text={needle ? "Try a different search term." : emptyText ?? "Records will appear here as soon as they are created."} />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-xl border border-border md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>{columns.map((c) => <th key={c.header} scope="col" className="px-4 py-3 font-medium">{c.header}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {slice.map((r) => (
                  <tr key={rowKey(r)} className="transition-colors hover:bg-muted/40">
                    {columns.map((c) => <td key={c.header} className={cn("px-4 py-3 align-middle", c.className)}>{c.cell(r)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="space-y-3 md:hidden">
            {slice.map((r) => (
              <li key={rowKey(r)} className="rounded-xl border border-border bg-card p-4">
                <dl className="space-y-2">
                  {columns.map((c) => (
                    <div key={c.header} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-start gap-3 text-sm">
                      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{c.header}</dt>
                      <dd className="min-w-0 break-words">{c.cell(r)}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </>
      )}
      <Pager page={current} pages={pages} onPage={setPage} />
    </div>
  );
}

export interface Step { label: string; state: "done" | "current" | "todo" | "stopped"; note?: string }

export function StepTimeline({ steps }: { steps: Step[] }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
      {steps.map((s, i) => (
        <li key={s.label} className="flex gap-3 sm:flex-col sm:gap-2">
          <div className="flex items-center gap-2 sm:w-full">
            <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
              s.state === "done" && "bg-success text-primary-foreground",
              s.state === "current" && "bg-brand text-primary-foreground ring-4 ring-brand-soft",
              s.state === "stopped" && "bg-destructive text-destructive-foreground",
              s.state === "todo" && "bg-muted text-muted-foreground")}>
              {i + 1}
            </span>
            {i < steps.length - 1 ? <span className={cn("hidden h-0.5 flex-1 rounded sm:block", s.state === "done" ? "bg-success" : "bg-border")} /> : null}
          </div>
          <div className="min-w-0">
            <p className={cn("text-sm font-medium", s.state === "todo" ? "text-muted-foreground" : "text-foreground")}>{s.label}</p>
            {s.note ? <p className="text-xs text-muted-foreground">{s.note}</p> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function Notice({ tone = "brand", children }: { tone?: Tone; children: ReactNode }) {
  return <div className={cn("rounded-xl px-4 py-3 text-sm leading-relaxed", TONE[tone])}>{children}</div>;
}
