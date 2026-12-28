import { useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { requireFields, type Errors } from "@/lib/validation";
import { cn } from "@/lib/utils";

export interface FormApi {
  values: Record<string, string>;
  errors: Errors;
  set: (key: string, value: string) => void;
}

export function useForm<T extends Record<string, string>>(initial: T) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const set = (key: string, value: string) => {
    setValues((p) => ({ ...p, [key]: value }));
    setErrors((e) => {
      if (!(key in e)) return e;
      const next = { ...e };
      delete next[key];
      return next;
    });
  };
  /** Checks required fields plus any extra errors; shows them and returns whether the form is valid. */
  const validate = (required: Record<string, string>, extra: Errors = {}): boolean => {
    const errs = { ...requireFields(values, required), ...extra };
    setErrors(errs);
    const ok = Object.keys(errs).length === 0;
    if (!ok) toast.error("Please fix the highlighted fields.");
    return ok;
  };
  return { values, errors, set, setErrors, setValues, validate };
}

function Wrap({ id, label, error, hint, required, children, className }: {
  id: string; label: string; error: string | undefined; hint?: string | undefined; required?: boolean | undefined;
  children: ReactNode; className?: string | undefined;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className="text-[13px] font-medium text-foreground">
        {label}
        {required ? <span className="text-destructive"> *</span> : null}
      </Label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-destructive">{error}</p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}

interface BaseProps {
  form: FormApi;
  name: string;
  label: string;
  required?: boolean;
  hint?: string;
  placeholder?: string;
  className?: string;
}

const fieldCls = "h-11 rounded-xl bg-card";

export function TextField({ form, name, label, required, hint, placeholder, className, type = "text", ...rest }: BaseProps & {
  type?: string; inputMode?: "numeric" | "tel" | "email" | "text"; maxLength?: number; min?: string; autoComplete?: string;
}) {
  const error = form.errors[name];
  return (
    <Wrap id={name} label={label} error={error} hint={hint} required={required} className={className}>
      <Input id={name} type={type} value={form.values[name] ?? ""} placeholder={placeholder}
        onChange={(e) => form.set(name, e.target.value)} aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        className={cn(fieldCls, error && "border-destructive")} {...rest} />
    </Wrap>
  );
}

export function PasswordField({ form, name, label, required, hint, className, autoComplete }: BaseProps & { autoComplete?: string }) {
  const [show, setShow] = useState(false);
  const error = form.errors[name];
  return (
    <Wrap id={name} label={label} error={error} hint={hint} required={required} className={className}>
      <div className="relative">
        <Input id={name} type={show ? "text" : "password"} value={form.values[name] ?? ""} autoComplete={autoComplete}
          onChange={(e) => form.set(name, e.target.value)} aria-invalid={error ? true : undefined}
          className={cn(fieldCls, "pr-11", error && "border-destructive")} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground hover:text-foreground">
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </Wrap>
  );
}

export function AreaField({ form, name, label, required, hint, placeholder, className, rows = 3 }: BaseProps & { rows?: number }) {
  const error = form.errors[name];
  return (
    <Wrap id={name} label={label} error={error} hint={hint} required={required} className={className}>
      <Textarea id={name} rows={rows} value={form.values[name] ?? ""} placeholder={placeholder}
        onChange={(e) => form.set(name, e.target.value)} aria-invalid={error ? true : undefined}
        className={cn("rounded-xl bg-card", error && "border-destructive")} />
    </Wrap>
  );
}

export type Option = string | { value: string; label: string };
const optValue = (o: Option) => (typeof o === "string" ? o : o.value);
const optLabel = (o: Option) => (typeof o === "string" ? o : o.label);

export function SelectField({ form, name, label, required, hint, placeholder = "Select…", className, options }: BaseProps & { options: Option[] }) {
  const error = form.errors[name];
  return (
    <Wrap id={name} label={label} error={error} hint={hint} required={required} className={className}>
      <Select value={form.values[name] ?? ""} onValueChange={(v) => form.set(name, v)}>
        <SelectTrigger id={name} aria-invalid={error ? true : undefined} className={cn(fieldCls, "w-full", error && "border-destructive")}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={optValue(o)} value={optValue(o)}>{optLabel(o)}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Wrap>
  );
}

const ALL = "__all";

/** A standalone dropdown where the empty string means "all". */
export function FilterSelect({ label, value, onChange, options, allLabel = "All", className, id }: {
  label: string; value: string; onChange: (v: string) => void; options: Option[]; allLabel?: string | null;
  className?: string; id: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id} className="text-[13px] font-medium text-foreground">{label}</Label>
      <Select value={value === "" ? (allLabel === null ? "" : ALL) : value} onValueChange={(v) => onChange(v === ALL ? "" : v)}>
        <SelectTrigger id={id} className="h-10 w-full rounded-xl bg-card">
          <SelectValue placeholder="Select…" />
        </SelectTrigger>
        <SelectContent>
          {allLabel === null ? null : <SelectItem value={ALL}>{allLabel}</SelectItem>}
          {options.map((o) => (
            <SelectItem key={optValue(o)} value={optValue(o)}>{optLabel(o)}</SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function CheckField({ form, name, children }: { form: FormApi; name: string; children: ReactNode }) {
  const error = form.errors[name];
  return (
    <div className="space-y-1.5">
      <div className="flex items-start gap-3">
        <Checkbox id={name} checked={form.values[name] === "yes"} className="mt-0.5"
          onCheckedChange={(v) => form.set(name, v === true ? "yes" : "")} aria-invalid={error ? true : undefined} />
        <Label htmlFor={name} className="text-sm font-normal leading-relaxed text-muted-foreground">{children}</Label>
      </div>
      {error ? <p role="alert" className="text-xs font-medium text-destructive">{error}</p> : null}
    </div>
  );
}
