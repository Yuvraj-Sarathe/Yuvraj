"use client";

import { cn } from "@/lib/utils";
import { forwardRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

/* ---------------------------------- Button --------------------------------- */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button({ className, variant = "secondary", size = "md", ...props }, ref) {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-all duration-150 select-none",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400/60",
          "disabled:opacity-40 disabled:pointer-events-none",
          size === "sm" ? "h-8 px-3 text-[13px]" : "h-10 px-4 text-sm",
          variant === "primary" &&
            "bg-emerald-400 text-emerald-950 hover:bg-emerald-300 active:bg-emerald-400 font-semibold shadow-[0_1px_0_rgba(255,255,255,0.15)_inset]",
          variant === "secondary" &&
            "bg-white/[0.06] text-foreground border border-line hover:bg-white/[0.09] hover:border-white/[0.14] active:bg-white/[0.04]",
          variant === "ghost" &&
            "text-muted hover:text-foreground hover:bg-white/[0.05]",
          variant === "danger" &&
            "bg-rose-500/10 text-rose-300 border border-rose-500/25 hover:bg-rose-500/20",
          className
        )}
        {...props}
      />
    );
  }
);

/* ---------------------------------- Inputs --------------------------------- */

const inputBase =
  "w-full rounded-lg bg-black/25 border border-line px-3 text-sm text-foreground placeholder:text-faint transition-colors focus:outline-none focus:border-emerald-400/50 focus:ring-2 focus:ring-emerald-400/10";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return <input ref={ref} className={cn(inputBase, "h-10", className)} {...props} />;
  }
);

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(
  function Textarea({ className, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        className={cn(inputBase, "min-h-24 py-2.5 leading-relaxed resize-y", className)}
        {...props}
      />
    );
  }
);

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...props }, ref) {
    return (
      <select
        ref={ref}
        className={cn(inputBase, "h-10 appearance-none bg-surface cursor-pointer [&>option]:bg-surface", className)}
        {...props}
      >
        {children}
      </select>
    );
  }
);

export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <label className={cn("block text-[13px] font-medium text-muted mb-1.5", className)}>
      {children}
    </label>
  );
}

/* ---------------------------------- Badge ---------------------------------- */

export function Badge({
  children,
  className,
  dot,
}: {
  children: ReactNode;
  className?: string;
  dot?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-wide",
        "border-line bg-white/[0.04] text-muted",
        className
      )}
    >
      {dot && <span className={cn("size-1.5 rounded-full", dot)} />}
      {children}
    </span>
  );
}

/* ---------------------------------- Card ----------------------------------- */

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-line bg-surface",
        className
      )}
    >
      {children}
    </div>
  );
}

/* -------------------------------- Empty state ------------------------------- */

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="size-12 rounded-xl border border-line bg-elevated flex items-center justify-center text-muted">
        {icon}
      </div>
      <div>
        <p className="font-semibold text-foreground">{title}</p>
        <p className="text-sm text-muted mt-1 max-w-sm">{description}</p>
      </div>
      {action}
    </div>
  );
}

/* --------------------------------- Spinner ---------------------------------- */

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block size-4 rounded-full border-2 border-current border-t-transparent animate-spin",
        className
      )}
    />
  );
}
