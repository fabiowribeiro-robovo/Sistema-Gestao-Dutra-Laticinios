import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "number" | "date" | "textarea" | "select" | "checkbox";
  options?: { value: string; label: string }[];
  required?: boolean;
  /** Empty value is saved as "no value" instead of 0 or "". */
  nullable?: boolean;
  wide?: boolean;
  placeholder?: string;
  step?: string;
};

type FormState = Record<string, string | boolean>;
export type Values = Record<string, unknown>;

function toFormState(fields: Field[], initial: Values): FormState {
  const state: FormState = {};
  for (const f of fields) {
    const v = initial[f.name];
    state[f.name] = f.type === "checkbox" ? Boolean(v ?? true) : v == null ? "" : String(v);
  }
  return state;
}

function toValues(fields: Field[], state: FormState): Values {
  const values: Values = {};
  for (const f of fields) {
    const v = state[f.name];
    if (f.type === "checkbox") values[f.name] = Boolean(v);
    else if (f.type === "number") {
      const text = String(v ?? "").replace(",", ".").trim();
      values[f.name] = text === "" ? (f.nullable ? null : 0) : Number(text);
    } else if (f.type === "date" || f.type === "select") {
      values[f.name] = v === "" && f.nullable ? null : v;
    } else values[f.name] = String(v ?? "").trim();
  }
  return values;
}

const controlClass =
  "flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-hidden";

export function EntityDialog({
  open,
  onOpenChange,
  title,
  description,
  fields,
  initial,
  submitLabel = "Salvar",
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  fields: Field[];
  initial: Values;
  submitLabel?: string;
  onSubmit: (values: Values) => Promise<unknown>;
}) {
  const [state, setState] = useState<FormState>(() => toFormState(fields, initial));
  const [busy, setBusy] = useState(false);

  // Reload the form each time the dialog opens for a different record.
  useEffect(() => {
    if (open) setState(toFormState(fields, initial));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      await onSubmit(toValues(fields, state));
      onOpenChange(false);
    } catch {
      // The caller already reported the failure; keep the dialog open.
    } finally {
      setBusy(false);
    }
  }

  const set = (name: string, value: string | boolean) => setState((s) => ({ ...s, [name]: value }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">{title}</DialogTitle>
          <DialogDescription>{description ?? "Preencha os campos e salve."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => {
              const id = `field-${f.name}`;
              const value = state[f.name];
              if (f.type === "checkbox") {
                return (
                  <label key={f.name} htmlFor={id} className="flex items-center gap-2 self-end pb-2 text-sm font-medium">
                    <input id={id} type="checkbox" className="size-4 accent-primary" checked={Boolean(value)} onChange={(e) => set(f.name, e.target.checked)} />
                    {f.label}
                  </label>
                );
              }
              return (
                <div key={f.name} className={f.wide || f.type === "textarea" ? "space-y-1.5 sm:col-span-2" : "space-y-1.5"}>
                  <Label htmlFor={id}>
                    {f.label}
                    {f.required && <span className="text-destructive"> *</span>}
                  </Label>
                  {f.type === "textarea" ? (
                    <Textarea id={id} rows={3} value={String(value ?? "")} onChange={(e) => set(f.name, e.target.value)} />
                  ) : f.type === "select" ? (
                    <select id={id} className={controlClass} required={f.required} value={String(value ?? "")} onChange={(e) => set(f.name, e.target.value)}>
                      <option value="">Selecione…</option>
                      {(f.options ?? []).map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      id={id}
                      type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"}
                      {...(f.type === "number" ? { step: f.step ?? "0.01", min: "0", inputMode: "decimal" as const } : {})}
                      required={f.required}
                      placeholder={f.placeholder}
                      value={String(value ?? "")}
                      onChange={(e) => set(f.name, e.target.value)}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={busy}>
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
