
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AuthForm({
  mode,
}: {
  mode: "login" | "signup" | "admin";
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [forgotPassword, setForgotPassword] = useState(false);

  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMessage("");

    const supabase = createClient();

    if (forgotPassword) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      setMessage(
        error
          ? error.message
          : "Password reset email sent! Please check your inbox."
      );
    } else if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            phone,
            address,
            role: "customer",
          },
        },
      });

      if (error) setMessage(error.message);
      else {
        setMessage(
          data.session
            ? "Account created successfully."
            : "Account created. Check your email to confirm, then sign in."
        );
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMessage(error.message);
      } else {
        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", data.user.id)
          .single();

        if (profileError) {
          setMessage("Unable to load your account. Please try again.");
        } else if (mode === "admin" && profile?.role !== "admin") {
          await supabase.auth.signOut();
          setMessage("This account does not have administrator access.");
        } else if (mode === "login" && profile?.role === "admin") {
          router.push("/admin");
          router.refresh();
        } else {
          router.push(
            profile?.role === "admin" ? "/admin" : "/customer"
          );
          router.refresh();
        }
      }
    }

    setBusy(false);
  }

  return (
    <form
      onSubmit={submit}
      className="card"
      style={{ maxWidth: 480, margin: "30px auto" }}
    >
      <h2 style={{ marginTop: 0 }}>
        {forgotPassword
          ? "Reset your password"
          : mode === "signup"
          ? "Create customer account"
          : mode === "admin"
          ? "Administrator sign in"
          : "Customer sign in"}
      </h2>

      {mode === "signup" && !forgotPassword && (
        <>
          <div className="field">
            <label>Full name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Contact number</label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Delivery address</label>
            <textarea
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
        </>
      )}

      <div className="field">
        <label>Email address</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      {!forgotPassword && (
        <div className="field">
          <label>Password</label>
          <input
            type="password"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
      )}

      {!forgotPassword && mode === "login" && (
        <p>
          <button
            type="button"
            onClick={() => setForgotPassword(true)}
            style={{
              border: "none",
              background: "none",
              color: "#2563eb",
              cursor: "pointer",
              padding: 0,
            }}
          >
            Forgot Password?
          </button>
        </p>
      )}

      <button
        className="btn"
        disabled={busy}
        style={{ width: "100%" }}
      >
        {busy
          ? "Please wait..."
          : forgotPassword
          ? "Send Reset Email"
          : mode === "signup"
          ? "Create account"
          : "Sign in"}
      </button>

      {forgotPassword && (
        <p>
          <button
            type="button"
            onClick={() => {
              setForgotPassword(false);
              setMessage("");
            }}
          >
            Back to Sign In
          </button>
        </p>
      )}

      {message && (
        <p role="status" className="muted">
          {message}
        </p>
      )}
    </form>
  );
}
