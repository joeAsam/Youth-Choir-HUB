"use client";

import { useState } from "react";
import type { Due, DueInput } from "@/lib/types";
import { errorMessage } from "@/lib/useResource";
import { Button, Dialog, ErrorNote, Field, TextArea } from "./ui";

/** Add or edit a due or levy. Leaders only. */
export function DueForm({ due, onClose, onSave }: { due?: Due; onClose: () => void; onSave: (input: DueInput) => Promise<void> }) {
  const [title, setTitle] = useState(due?.title ?? "");
  const [amount, setAmount] = useState(due ? String(due.amount) : "");
  const [dueDate, setDueDate] = useState(due?.dueDate ?? "");
  const [description, setDescription] = useState(due?.description ?? "");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const problems = {
    title: title.trim() ? undefined : "Give it a name, like November dues.",
    amount: Number(amount) > 0 ? undefined : "Enter an amount above zero.",
  };

  const save = async () => {
    setTouched(true);
    if (problems.title || problems.amount) return;
    setBusy(true);
    setError(null);
    try {
      await onSave({ title: title.trim(), amount: Number(amount), dueDate: dueDate || null, description: description.trim() || undefined });
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={due ? "Edit due" : "Add a due"}
      footer={
        <>
          <Button variant="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button busy={busy} onClick={save}>
            {due ? "Save changes" : "Add due"}
          </Button>
        </>
      }
    >
      <div className="form form--grid">
        <Field label="Name" value={title} onChange={(e) => setTitle(e.target.value)} error={touched ? problems.title : undefined} hint={due ? undefined : "Every current member is added as unpaid."} />
        <div className="form__pair">
          <Field label="Amount (₦)" type="number" inputMode="decimal" min="0" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} error={touched ? problems.amount : undefined} />
          <Field label="Pay by (optional)" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
        <TextArea label="Details (optional)" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        {error && <ErrorNote message={error} />}
      </div>
    </Dialog>
  );
}
