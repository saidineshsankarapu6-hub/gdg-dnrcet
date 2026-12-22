"use client";

import { useActionState } from "react";
import { login, type LoginState } from "../actions";

const input =
  "w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink outline-none transition-shadow placeholder:text-muted/70 focus:border-google-blue focus:ring-4 focus:ring-blue-tint";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, undefined);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-ink-soft">Email</label>
        <input id="username" name="username" required autoComplete="username" inputMode="email" className={input} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-ink-soft">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={input} />
      </div>
      {state?.error && (
        <p role="alert" className="rounded-xl bg-red-tint px-4 py-3 text-sm font-medium text-google-red">{state.error}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="btn-pop w-full rounded-full bg-google-blue-dark py-3.5 font-semibold text-white disabled:opacity-70"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
