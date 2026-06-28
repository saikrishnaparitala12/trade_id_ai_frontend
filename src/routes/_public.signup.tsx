import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useSignup } from "@/lib/api/hooks";

export const Route = createFileRoute("/_public/signup")({
  head: () => ({ meta: [{ title: "Create account — TradeIQ AI" }] }),
  component: Signup,
});

function Signup() {
  const navigate = useNavigate();
  const signup = useSignup();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [referralCode] = useState(() =>
    typeof window === "undefined" ? undefined : new URLSearchParams(window.location.search).get("ref") ?? undefined,
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await signup.mutateAsync({ fullName, email, password, referralCode });
      toast.success("Account created! Welcome to TradeIQ.");
      navigate({ to: "/dashboard" });
    } catch {
      // global mutation onError in router.tsx handles the toast
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid place-items-center px-4 py-12">
      <Card className="w-full max-w-md p-8">
        <div className="flex justify-center mb-6"><Logo /></div>
        <h1 className="text-2xl font-bold text-center">Start your free trial</h1>
        <p className="text-sm text-muted-foreground text-center mt-1">14 days of TradeIQ Pro. No card required.</p>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-1.5"><Label>Full name</Label><Input placeholder="Jane Doe" value={fullName} onChange={(e) => setFullName(e.target.value)} required /></div>
          <div className="space-y-1.5"><Label>Email</Label><Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <div className="space-y-1.5"><Label>Password</Label>
            <div className="relative">
              <Input type={showPassword ? "text" : "password"} placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required className="pr-10" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors" tabIndex={-1}>
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <Button className="w-full gradient-primary text-white border-0" type="submit" disabled={signup.isPending}>
            {signup.isPending ? "Creating..." : "Create account"}
          </Button>
        </form>
        <p className="text-center text-sm text-muted-foreground mt-6">Already have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link></p>
      </Card>
    </div>
  );
}
