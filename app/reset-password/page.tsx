
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setBusy(true);

    const supabase = createClient();

    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      setMessage(error.message);
      setBusy(false);
      return;
    }

    await supabase.auth.signOut();

    setMessage("Password successfully changed! Redirecting to login...");

    setTimeout(() => {
      router.push("/login");
      router.refresh();
    }, 2000);
  }

  return (
    <main className="container">
      <form
        onSubmit={handleSubmit}
        className="card"
        style={{ maxWidth: 480, margin: "40px auto" }}
      >
        <h2>Set New Password</h2>

        <div className="field">
          <label>New Password</label>
          <input
            type="password"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="field">
          <label>Confirm New Password</label>
          <input
            type="password"
            minLength={8}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>

        <button
          className="btn"
          disabled={busy}
          style={{ width: "100%" }}
        >
          {busy ? "Updating..." : "Update Password"}
        </button>

        {message && <p role="status">{message}</p>}
      </form>
    </main>
  );
}
