"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { shareDetails } from "@/app/actions/share-details";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contactSchema, type ContactInput } from "@/lib/contact-schema";
import { cn } from "@/lib/utils";

const FIELD_CLASS =
  "h-12 rounded-xl bg-[color:var(--c-field)] px-3.5 text-base text-[color:var(--c-text)] md:text-base";

type FieldName = "name" | "email";

type FieldConfig = {
  name: FieldName;
  label: string;
  placeholder: string;
  type?: string;
  inputMode?: "email" | "tel" | "text";
  autoComplete: string;
};

const FIELDS: FieldConfig[] = [
  { name: "name", label: "Name", placeholder: "Your name", autoComplete: "name" },
  {
    name: "email",
    label: "Email",
    placeholder: "Email address",
    type: "email",
    inputMode: "email",
    autoComplete: "email",
  },
];

type Status = "idle" | "sent" | "unavailable";

export function ShareDetailsForm({ contactEmail }: { contactEmail: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [noteOpen, setNoteOpen] = useState(false);
  const confirmationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status === "sent") confirmationRef.current?.focus();
  }, [status]);
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", company: "", role: "", note: "", leaveBlank: "" },
  });

  async function onSubmit(values: ContactInput) {
    setStatus("idle");
    let result: Awaited<ReturnType<typeof shareDetails>>;
    try {
      result = await shareDetails(values);
    } catch {
      setStatus("unavailable");
      return;
    }
    if (result.ok) {
      setStatus("sent");
      return;
    }
    if (result.reason === "invalid") {
      for (const [field, message] of Object.entries(result.fieldErrors)) {
        if (message) setError(field as keyof ContactInput, { message });
      }
      return;
    }
    setStatus("unavailable");
  }

  useEffect(() => {
    if (noteOpen) setFocus("note");
  }, [noteOpen, setFocus]);

  if (status === "sent") {
    return (
      <div
        ref={confirmationRef}
        role="status"
        tabIndex={-1}
        className="rounded-xl bg-[color:var(--c-field)] p-4 outline-none"
      >
        <p className="font-heading text-lg text-[color:var(--c-text)]">I have your details.</p>
        <p className="mt-1 text-sm leading-6 text-[color:var(--c-text-secondary)]">
          I will reply by email.
        </p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3">
      {FIELDS.map((field) => {
        const error = errors[field.name]?.message;
        const id = `share-${field.name}`;
        return (
          <div key={field.name} className="flex flex-col gap-1.5">
            <Label htmlFor={id} className="sr-only">
              {field.label}
            </Label>
            <Input
              id={id}
              type={field.type ?? "text"}
              inputMode={field.inputMode}
              autoComplete={field.autoComplete}
              placeholder={field.placeholder}
              aria-required
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
              className={FIELD_CLASS}
              {...register(field.name)}
            />
            {error ? (
              <p id={`${id}-error`} className="text-sm text-[color:var(--c-error)]">
                {error}
              </p>
            ) : null}
          </div>
        );
      })}

      {noteOpen ? (
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="share-note" className="sr-only">
            Note
          </Label>
          <Textarea
            id="share-note"
            rows={2}
            placeholder="Where we met, or what you would like to talk about"
            aria-invalid={errors.note ? true : undefined}
            aria-describedby={errors.note ? "share-note-error" : undefined}
            className={cn(FIELD_CLASS, "h-auto min-h-20 py-3")}
            {...register("note")}
          />
          {errors.note?.message ? (
            <p id="share-note-error" className="text-sm text-[color:var(--c-error)]">
              {errors.note.message}
            </p>
          ) : null}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setNoteOpen(true)}
          className="-my-1 inline-flex min-h-11 items-center self-start text-sm font-semibold text-[color:var(--c-primary)] underline underline-offset-4"
        >
          Add a note
        </button>
      )}

      <div aria-hidden="true" className="sr-only">
        <label htmlFor="share-leave-blank">Leave this field empty</label>
        <input id="share-leave-blank" type="text" tabIndex={-1} autoComplete="off" {...register("leaveBlank")} />
      </div>

      {status === "unavailable" ? (
        <p role="alert" className="text-sm leading-6 text-[color:var(--c-error)]">
          Your details could not be sent. Try again, or email me at{" "}
          <a href={`mailto:${contactEmail}`} className="underline underline-offset-2">
            {contactEmail}
          </a>
          .
        </p>
      ) : null}

      <Button
        type="submit"
        disabled={isSubmitting}
        className="h-12 w-full rounded-xl text-base font-semibold"
      >
        {isSubmitting ? "Sending" : "Send details"}
      </Button>

    </form>
  );
}
