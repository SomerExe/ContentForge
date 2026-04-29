import { useState } from "react";
import type { AuthResponse } from "../../utils/authApi";
import { loginUser, registerUser } from "../../utils/authApi";

type AuthScreenProps = {
  onAuthSuccess: (auth: AuthResponse) => void;
};

export function AuthScreen({ onAuthSuccess }: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "register">("login");

  const [name, setName] = useState("Somer");
  const [email, setEmail] = useState("somer@test.com");
  const [password, setPassword] = useState("123456");

  const [status, setStatus] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setIsLoading(true);
      setStatus(mode === "login" ? "Logging in..." : "Creating account...");

      const auth =
        mode === "login"
          ? await loginUser({
              email,
              password,
            })
          : await registerUser({
              name,
              email,
              password,
            });

      setStatus("Success.");
      onAuthSuccess(auth);
    } catch (error) {
      console.error(error);

      if (error instanceof Error) {
        setStatus(error.message);
        return;
      }

      setStatus("Authentication failed.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <h1>ContentForge</h1>
          <p>AI powered content creation studio</p>
        </div>

        <div className="auth-tabs">
          <button
            className={mode === "login" ? "active-auth-tab" : ""}
            onClick={() => setMode("login")}
            type="button"
          >
            Login
          </button>
          <button
            className={mode === "register" ? "active-auth-tab" : ""}
            onClick={() => setMode("register")}
            type="button"
          >
            Register
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "register" && (
            <label>
              Name
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
              />
            </label>
          )}

          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 6 characters"
            />
          </label>

          <button className="auth-submit-button" disabled={isLoading}>
            {mode === "login" ? "Login" : "Create Account"}
          </button>
        </form>

        {status && <p className="auth-status">{status}</p>}

        <p className="auth-hint">
          Backend Docker açık olmalı: <strong>http://localhost:5000</strong>
        </p>
      </section>
    </main>
  );
}