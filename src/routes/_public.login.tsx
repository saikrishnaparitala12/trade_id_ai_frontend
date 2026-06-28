import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useLogin } from "@/lib/api/hooks";
import { apiData, setAuthSession } from "@/lib/api/client";
import { mapUser } from "@/lib/api/mappers";
import type { AuthResponse } from "@/lib/api/types";
import { Eye, EyeOff } from "lucide-react";

export const Route = createFileRoute("/_public/login")({
  head: () => ({ meta: [{ title: "Sign in — TradeIQ AI" }] }),
  component: Login,
});

type Screen = "login" | "2fa" | "forgot" | "verify-otp" | "verify-2fa" | "new-password";

function Login() {
  const navigate = useNavigate();
  const login = useLogin();

  const [screen, setScreen] = useState<Screen>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [twoFAToken, setTwoFAToken] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [pending, setPending] = useState(false);

  // ── Login ──────────────────────────────────────────────────────────────
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const result: any = await login.mutateAsync({ email, password } as any);
      if (result?.requiresTwoFA) { setScreen("2fa"); return; }
      toast.success("Signed in");
      navigate({ to: "/dashboard" });
    } catch (err: any) {
      toast.error(err.message ?? "Sign in failed");
    }
  };

  // ── 2FA verify (login) ─────────────────────────────────────────────────
  const handleTwoFA = async (e: FormEvent) => {
    e.preventDefault();
    setPending(true);
    try {
      const result = await apiData<AuthResponse>("/auth/login", {
        method: "POST", auth: false,
        body: { email, password, twoFAToken },
      });
      setAuthSession({ ...result, user: mapUser(result.user) });
      toast.success("Signed in");
      navigate({ to: "/dashboard" });
    } catch (err: any) {
      toast.error(err.message ?? "Invalid code");
    } finally { setPending(false); }
  };

  // ── Forgot password — request OTP ─────────────────────────────────────
  const handleForgotRequest = async (e: FormEvent) => {
    e.preventDefault();
    if (!email) { toast.error("Enter your email first"); return; }
    setPending(true);
    try {
      const res = await apiData<{ message: string; requires2FA: boolean }>("/auth/forgot-password", {
        method: "POST", auth: false, body: { email },
      });
      toast.success(res.message);
      setScreen(res.requires2FA ? "verify-2fa" : "verify-otp");
    } catch (err: any) {
      toast.error(err.message ?? "Failed to send code");
    } finally { setPending(false); }
  };

  // ── Forgot password — verify OTP → new password ────────────────────────
  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) { toast.error("Enter the 6-digit code"); return; }
    setScreen("new-password");
  };

  // ── Forgot password — verify 2FA → new password ────────────────────────
  const handleVerify2FA = async (e: FormEvent) => {
    e.preventDefault();
    if (twoFAToken.length !== 6) { toast.error("Enter 6-digit code from Google Authenticator"); return; }
    setScreen("new-password");
  };

  // ── Reset password ─────────────────────────────────────────────────────
  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    setPending(true);
    try {
      const body: any = { email, newPassword };
      if (screen === "new-password" && otp) body.otp = otp;
      if (screen === "new-password" && twoFAToken) body.twoFAToken = twoFAToken;
      const res = await apiData<{ message: string }>("/auth/reset-password", {
        method: "POST", auth: false, body,
      });
      toast.success(res.message);
      setScreen("login");
      setOtp(""); setTwoFAToken(""); setNewPassword("");
    } catch (err: any) {
      toast.error(err.message ?? "Reset failed");
    } finally { setPending(false); }
  };

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-[calc(100vh-4rem)] grid place-items-center px-4 py-12">
      <Card className="w-full max-w-md p-8">
        <div className="flex justify-center mb-6"><Logo /></div>

        {/* LOGIN */}
        {screen === "login" && (
          <>
            <h1 className="text-2xl font-bold text-center">Welcome back</h1>
            <p className="text-sm text-muted-foreground text-center mt-1">Sign in to your TradeIQ account</p>
            <form className="mt-6 space-y-4" onSubmit={handleLogin}>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <Label>Password</Label>
                  <button type="button" className="text-xs text-primary hover:underline" onClick={() => setScreen("forgot")}>
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button className="w-full gradient-primary text-white border-0" type="submit" disabled={login.isPending}>
                {login.isPending ? "Signing in..." : "Sign in"}
              </Button>
            </form>
            <p className="text-center text-sm text-muted-foreground mt-6">
              No account? <Link to="/signup" className="text-primary hover:underline">Sign up</Link>
            </p>
          </>
        )}

        {/* 2FA VERIFY (login) */}
        {screen === "2fa" && (
          <>
            <h1 className="text-2xl font-bold text-center">Two-Factor Auth</h1>
            <p className="text-sm text-muted-foreground text-center mt-1">Enter the 6-digit code from Google Authenticator</p>
            <form className="mt-6 space-y-4" onSubmit={handleTwoFA}>
              <Input
                placeholder="000000" maxLength={6} autoFocus
                value={twoFAToken} onChange={(e) => setTwoFAToken(e.target.value.replace(/\D/g, ""))}
                className="text-center text-2xl tracking-widest"
              />
              <Button className="w-full gradient-primary text-white border-0" type="submit" disabled={pending || twoFAToken.length !== 6}>
                {pending ? "Verifying..." : "Verify & Sign in"}
              </Button>
            </form>
            <button className="mt-4 w-full text-sm text-muted-foreground hover:text-foreground text-center" onClick={() => { setScreen("login"); setTwoFAToken(""); }}>
              ← Back to login
            </button>
          </>
        )}

        {/* FORGOT — enter email */}
        {screen === "forgot" && (
          <>
            <h1 className="text-2xl font-bold text-center">Reset Password</h1>
            <p className="text-sm text-muted-foreground text-center mt-1">We'll send a code to your email</p>
            <form className="mt-6 space-y-4" onSubmit={handleForgotRequest}>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <Button className="w-full gradient-primary text-white border-0" type="submit" disabled={pending}>
                {pending ? "Sending..." : "Send reset code"}
              </Button>
            </form>
            <button className="mt-4 w-full text-sm text-muted-foreground hover:text-foreground text-center" onClick={() => setScreen("login")}>
              ← Back to login
            </button>
          </>
        )}

        {/* VERIFY OTP (email code) */}
        {screen === "verify-otp" && (
          <>
            <h1 className="text-2xl font-bold text-center">Enter Reset Code</h1>
            <p className="text-sm text-muted-foreground text-center mt-1">Check your email for a 6-digit code</p>
            <form className="mt-6 space-y-4" onSubmit={handleVerifyOtp}>
              <Input
                placeholder="000000" maxLength={6} autoFocus
                value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                className="text-center text-2xl tracking-widest"
              />
              <Button className="w-full gradient-primary text-white border-0" type="submit" disabled={otp.length !== 6}>
                Continue
              </Button>
            </form>
            <button className="mt-4 w-full text-sm text-muted-foreground hover:text-foreground text-center" onClick={() => setScreen("forgot")}>
              ← Resend code
            </button>
          </>
        )}

        {/* VERIFY 2FA (for forgot password when 2FA enabled) */}
        {screen === "verify-2fa" && (
          <>
            <h1 className="text-2xl font-bold text-center">Verify Identity</h1>
            <p className="text-sm text-muted-foreground text-center mt-1">Enter your Google Authenticator code to reset password</p>
            <form className="mt-6 space-y-4" onSubmit={handleVerify2FA}>
              <Input
                placeholder="000000" maxLength={6} autoFocus
                value={twoFAToken} onChange={(e) => setTwoFAToken(e.target.value.replace(/\D/g, ""))}
                className="text-center text-2xl tracking-widest"
              />
              <Button className="w-full gradient-primary text-white border-0" type="submit" disabled={twoFAToken.length !== 6}>
                Continue
              </Button>
            </form>
            <button className="mt-4 w-full text-sm text-muted-foreground hover:text-foreground text-center" onClick={() => setScreen("forgot")}>
              ← Back
            </button>
          </>
        )}

        {/* NEW PASSWORD */}
        {screen === "new-password" && (
          <>
            <h1 className="text-2xl font-bold text-center">Set New Password</h1>
            <p className="text-sm text-muted-foreground text-center mt-1">Choose a strong password for your account</p>
            <form className="mt-6 space-y-4" onSubmit={handleResetPassword}>
              <div className="space-y-1.5">
                <Label>New password</Label>
                <div className="relative">
                  <Input
                    type={showNewPassword ? "text" : "password"}
                    placeholder="At least 8 characters"
                    value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                    required minLength={8}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    onClick={() => setShowNewPassword((v) => !v)}
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button className="w-full gradient-primary text-white border-0" type="submit" disabled={pending}>
                {pending ? "Resetting..." : "Reset password"}
              </Button>
            </form>
          </>
        )}
      </Card>
    </div>
  );
}
