"use client";

import { Eye, EyeOff, Loader2, Lock, TriangleAlert, User } from "lucide-react";
import { useActionState, useId, useState } from "react";

import { loginAction, type LoginState } from "./actions";
import { KirishIcon } from "@/components/kabinet-icon";

const LABEL = "block text-[13px] font-semibold text-ink";
// Mobilda 16px — iOS Safari kichik shriftli maydonda sahifani kattalashtirib yubormasligi uchun.
const INPUT =
  "h-12 w-full rounded-[10px] border border-line bg-surface text-[16px] sm:text-[14px] text-ink outline-none transition-colors focus:border-accent-text";

const initial: LoginState = { status: "idle", message: "" };

export function LoginForm({contact}:{contact?:string}) {
  const [state, action, pending] = useActionState(loginAction, initial);
  const [show, setShow] = useState(false);
  const ids = { login: useId(), password: useId() };

  return (
    <form
      action={action}
      className="rounded-panel border border-line bg-surface p-6 shadow-yw transition-shadow duration-300 hover:shadow-yw-lg sm:p-8"
    >
      {state.status === "error" ? (
        <p
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-[10px] bg-danger-soft px-4 py-3 text-[13px] text-danger"
        >
          <TriangleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          {state.message}
        </p>
      ) : null}

      {state.status==="error" && /muzlat|muddati/.test(state.message) && contact ? <a href={contact} target="_blank" rel="noopener noreferrer" className="mb-5 block text-sm font-semibold text-accent-text">Administratorga murojaat qilish</a>:null}
      <div className="space-y-5">
        <div>
          <label htmlFor={ids.login} className={LABEL}>
            Login
          </label>
          <div className="relative mt-2">
            <User
              className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-ink-3"
              strokeWidth={1.8}
            />
            <input
              id={ids.login}
              name="login"
              required
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              maxLength={64}
              className={`${INPUT} pl-12 pr-4`}
            />
          </div>
        </div>

        <div>
          <label htmlFor={ids.password} className={LABEL}>
            Parol
          </label>
          <div className="relative mt-2">
            <Lock
              className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-ink-3"
              strokeWidth={1.8}
            />
            <input
              id={ids.password}
              name="password"
              type={show ? "text" : "password"}
              required
              autoComplete="current-password"
              maxLength={128}
              className={`${INPUT} pl-12 pr-12`}
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              aria-label={show ? "Parolni yashirish" : "Parolni koʻrsatish"}
              className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-ink-3 transition-colors hover:bg-surface-hover hover:text-ink"
            >
              {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
            </button>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-accent text-[15px] font-semibold text-accent-fg transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-[18px] animate-spin" /> : <KirishIcon className="size-[19px]" />}
        {pending ? "Kirilmoqda…" : "Kirish"}
      </button>
    </form>
  );
}
