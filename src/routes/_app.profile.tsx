import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Copy, Check, Shield, ShieldOff, Eye, EyeOff } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  useAuthUser, useUpdateProfile, useUpdateNotifications,
  useChangePassword, useDeleteAccount, useSetup2FA, useEnable2FA, useDisable2FA,
} from "@/lib/api/hooks";
import { initials } from "@/lib/api/mappers";

export const Route = createFileRoute("/_app/profile")({
  head: () => ({ meta: [{ title: "Profile — TradeIQ AI" }] }),
  component: Profile,
});

// ── Change Password Dialog ─────────────────────────────────────────────────
function PasswordField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const [show, setShow] = useState(false);
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="relative">
        <Input type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)} className="pr-10" />
        <button
          type="button"
          onClick={() => setShow(!show)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          tabIndex={-1}
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}

function ChangePasswordDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const changePassword = useChangePassword();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");

  const handleSubmit = async () => {
    if (next.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    if (next !== confirm) { toast.error("Passwords do not match"); return; }
    try {
      await changePassword.mutateAsync({ currentPassword: current, newPassword: next });
      toast.success("Password changed successfully");
      setCurrent(""); setNext(""); setConfirm("");
      onClose();
    } catch (e: any) {
      toast.error(e.message ?? "Failed to change password");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>Change Password</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <PasswordField label="Current password" value={current} onChange={setCurrent} />
          <PasswordField label="New password" value={next} onChange={setNext} />
          <PasswordField label="Confirm new password" value={confirm} onChange={setConfirm} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="gradient-primary text-white border-0" onClick={handleSubmit} disabled={changePassword.isPending}>
            {changePassword.isPending ? "Saving..." : "Change password"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── 2FA Setup Dialog ───────────────────────────────────────────────────────
function TwoFADialog({ open, onClose, isEnabled }: { open: boolean; onClose: () => void; isEnabled: boolean }) {
  const setup2FA = useSetup2FA();
  const enable2FA = useEnable2FA();
  const disable2FA = useDisable2FA();
  const [qrCode, setQrCode] = useState("");
  const [secret, setSecret] = useState("");
  const [token, setToken] = useState("");
  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState<"init" | "scan" | "disable">("init");

  useEffect(() => {
    if (open && isEnabled && step === "init") setStep("disable");
  }, [open, isEnabled]);

  const handleGenerate = async () => {
    try {
      const data = await setup2FA.mutateAsync();
      setQrCode(data.qrCode);
      setSecret(data.secret);
      setStep("scan");
    } catch (e: any) {
      toast.error(e.message ?? "Failed to setup 2FA");
    }
  };

  const handleCopyKey = () => {
    const text = secret;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text)
        .then(() => { setCopied(true); toast.success("Key copied — paste it in Google Authenticator"); setTimeout(() => setCopied(false), 2000); })
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  };

  const fallbackCopy = (text: string) => {
    const el = document.createElement("textarea");
    el.value = text;
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.focus(); el.select();
    try {
      document.execCommand("copy");
      setCopied(true);
      toast.success("Key copied — paste it in Google Authenticator");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Copy failed — please copy the key manually");
    }
    document.body.removeChild(el);
  };

  const handleEnable = async () => {
    try {
      await enable2FA.mutateAsync(token);
      toast.success("2FA enabled — your account is now more secure");
      setToken(""); onClose();
    } catch (e: any) {
      toast.error(e.message ?? "Invalid code");
    }
  };

  const handleDisable = async () => {
    try {
      await disable2FA.mutateAsync(token);
      toast.success("2FA disabled");
      setToken(""); onClose();
    } catch (e: any) {
      toast.error(e.message ?? "Invalid code");
    }
  };

  const reset = () => { onClose(); setStep("init"); setQrCode(""); setSecret(""); setToken(""); setCopied(false); };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && reset()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>
            {isEnabled ? "Disable Two-Factor Authentication" : "Enable Two-Factor Authentication"}
          </DialogTitle>
        </DialogHeader>

        {/* Step 1: not yet started */}
        {step === "init" && !isEnabled && (
          <div className="py-4 space-y-3">
            <p className="text-sm text-muted-foreground">
              Secure your account with an authenticator app (Google Authenticator, Authy, etc).
            </p>
            <Button className="w-full gradient-primary text-white border-0" onClick={handleGenerate} disabled={setup2FA.isPending}>
              {setup2FA.isPending ? "Generating..." : "Set up authenticator"}
            </Button>
          </div>
        )}

        {/* Step 2: scan QR / copy key */}
        {step === "scan" && (
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              Scan the QR code with your authenticator app, or copy the key manually.
            </p>

            {/* QR Code */}
            {qrCode && (
              <div className="flex justify-center">
                <img src={qrCode} alt="2FA QR Code" className="w-44 h-44 rounded-lg border" />
              </div>
            )}

            {/* Manual key with inline copy icon */}
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Manual entry key</Label>
              <div className="flex items-center gap-1 bg-muted rounded-md px-3 py-2">
                <span className="text-xs font-mono break-all flex-1 select-all">{secret}</span>
                <button
                  type="button"
                  onClick={handleCopyKey}
                  className="ml-1 shrink-0 text-muted-foreground hover:text-foreground transition-colors"
                  title="Copy key"
                >
                  {copied
                    ? <Check className="h-4 w-4 text-green-500" />
                    : <Copy className="h-4 w-4" />
                  }
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                In your app: tap <strong>+</strong> → <strong>Enter a setup key</strong> → paste above
              </p>
            </div>

            {/* OTP input */}
            <div className="space-y-1.5">
              <Label>Enter the 6-digit code from your app</Label>
              <Input
                placeholder="000000"
                maxLength={6}
                value={token}
                onChange={(e) => setToken(e.target.value.replace(/\D/g, ""))}
                className="text-center text-xl tracking-widest"
                autoFocus
              />
            </div>
          </div>
        )}

        {/* Disable step */}
        {step === "disable" && (
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              Enter the current 6-digit code from your authenticator app to disable 2FA.
            </p>
            <Input
              placeholder="000000"
              maxLength={6}
              value={token}
              onChange={(e) => setToken(e.target.value.replace(/\D/g, ""))}
              className="text-center text-xl tracking-widest"
              autoFocus
            />
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={reset}>Cancel</Button>
          {step === "scan" && (
            <Button
              className="gradient-primary text-white border-0"
              onClick={handleEnable}
              disabled={token.length !== 6 || enable2FA.isPending}
            >
              {enable2FA.isPending ? "Verifying..." : "Enable 2FA"}
            </Button>
          )}
          {step === "disable" && (
            <Button
              variant="destructive"
              onClick={handleDisable}
              disabled={token.length !== 6 || disable2FA.isPending}
            >
              {disable2FA.isPending ? "Disabling..." : "Disable 2FA"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ── Main Profile Page ──────────────────────────────────────────────────────
function Profile() {
  const navigate = useNavigate();
  const { data: user } = useAuthUser();
  const updateProfile = useUpdateProfile();
  const updateNotifications = useUpdateNotifications();
  const deleteAccount = useDeleteAccount();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [timezone, setTimezone] = useState(user?.timezone ?? "UTC");
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [twoFAOpen, setTwoFAOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const notifPrefs = user?.notificationPrefs;
  const planName = user?.subscription?.plan?.name ?? "Trial";
  const twoFAEnabled = user?.twoFAEnabled ?? false;

  const handleSave = async () => {
    try {
      await updateProfile.mutateAsync({ fullName, displayName, timezone });
      toast.success("Profile saved");
    } catch (e: any) { toast.error(e.message ?? "Failed to save"); }
  };

  const handleToggleNotif = async (key: string, val: boolean) => {
    try {
      await updateNotifications.mutateAsync({ [key]: val } as any);
      if (key === "dailySummary" && val) {
        toast.success("Daily summary enabled — you'll receive an email after each trade you add");
      }
    } catch (e: any) {
      toast.error(e.message ?? "Failed to update notification preference");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteAccount.mutateAsync();
      navigate({ to: "/login" });
    } catch (e: any) { toast.error(e.message ?? "Failed to delete"); }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">Manage your account and preferences.</p>
      </div>

      <ChangePasswordDialog open={passwordOpen} onClose={() => setPasswordOpen(false)} />
      <TwoFADialog open={twoFAOpen} onClose={() => setTwoFAOpen(false)} isEnabled={twoFAEnabled} />

      {/* Delete account dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle className="text-destructive">Delete Account</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="p-4 bg-destructive/10 rounded-lg border border-destructive/20 space-y-2">
              <p className="text-sm font-semibold text-destructive">⚠️ This is permanent and cannot be undone</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• All your trades and journal entries will be deleted</li>
                <li>• Your analytics and history will be lost</li>
                <li>• Your active subscription will be cancelled</li>
                <li>• You will not be able to log in with this email again</li>
              </ul>
            </div>
          </div>
          <DialogFooter className="flex-col gap-2 sm:flex-row">
            <Button variant="outline" className="w-full sm:w-auto" onClick={() => setDeleteOpen(false)}>
              Keep my account
            </Button>
            <Button variant="destructive" className="w-full sm:w-auto" onClick={handleDelete} disabled={deleteAccount.isPending}>
              {deleteAccount.isPending ? "Deleting..." : "Delete permanently"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Avatar card */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar className="h-20 w-20">
            <AvatarFallback className="gradient-primary text-white text-xl">{initials(user?.fullName ?? "TI")}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="text-xl font-bold">{user?.fullName ?? "—"}</div>
              <Badge className="gradient-primary text-white border-0">{planName}</Badge>
              {twoFAEnabled && <Badge variant="secondary" className="text-green-600 border-green-200">2FA On</Badge>}
            </div>
            <div className="text-sm text-muted-foreground">{user?.email}</div>
          </div>
        </div>
      </Card>

      {/* Account details */}
      <Card className="p-6">
        <div className="text-lg font-semibold mb-4">Account details</div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5"><Label>Full name</Label><Input value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Display name</Label><Input value={displayName} onChange={(e) => setDisplayName(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Email</Label><Input type="email" defaultValue={user?.email ?? ""} disabled /></div>
          <div className="space-y-1.5"><Label>Time zone</Label><Input value={timezone} onChange={(e) => setTimezone(e.target.value)} /></div>
        </div>
        <Button className="mt-5 gradient-primary text-white border-0" onClick={handleSave} disabled={updateProfile.isPending}>
          {updateProfile.isPending ? "Saving..." : "Save changes"}
        </Button>
      </Card>

      {/* Notifications */}
      <Card className="p-6">
        <div className="text-lg font-semibold mb-1">Notifications</div>
        <p className="text-xs text-muted-foreground mb-4">Email notifications are sent to {user?.email}</p>
        <div className="space-y-4">
          {[
            { l: "New signals", d: "Get an email when a new AI signal is published.", key: "newSignals", v: notifPrefs?.newSignals ?? true },
            { l: "Stop loss hit", d: "Alert when one of your open positions is stopped out.", key: "stopLossHit", v: notifPrefs?.stopLossHit ?? true },
            { l: "Trade summary", d: "Receive a trade + analytics summary after every trade you add to your journal.", key: "dailySummary", v: notifPrefs?.dailySummary ?? false },
            { l: "Product updates", d: "Occasional announcements about new features.", key: "productUpdates", v: notifPrefs?.productUpdates ?? false },
          ].map((n) => (
            <div key={n.l} className="flex items-center justify-between gap-4 py-2 border-b border-border/40 last:border-0">
              <div>
                <div className="text-sm font-medium">{n.l}</div>
                <div className="text-xs text-muted-foreground">{n.d}</div>
              </div>
              <Switch
                checked={n.v}
                onCheckedChange={(val) => handleToggleNotif(n.key, val)}
              />
            </div>
          ))}
        </div>
      </Card>

      {/* Security */}
      <Card className="p-6">
        <div className="text-lg font-semibold mb-4">Security</div>
        <div className="space-y-3">
          <Button variant="outline" className="w-full justify-start" onClick={() => setPasswordOpen(true)}>
            Change password
          </Button>
          <Button
            variant="outline"
            className={`w-full justify-start gap-2 ${twoFAEnabled ? "text-green-600 border-green-200" : ""}`}
            onClick={() => setTwoFAOpen(true)}
          >
            {twoFAEnabled
              ? <><Shield className="h-4 w-4" /> Two-factor authentication is ON</>
              : <><ShieldOff className="h-4 w-4" /> Enable two-factor authentication</>
            }
          </Button>
          <Button
            variant="outline"
            className="w-full justify-start text-destructive hover:text-destructive"
            onClick={() => setDeleteOpen(true)}
          >
            Delete account
          </Button>
        </div>
      </Card>
    </div>
  );
}
