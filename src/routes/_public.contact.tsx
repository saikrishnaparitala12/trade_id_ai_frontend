import { createFileRoute } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Mail, MessageSquare, Building2 } from "lucide-react";

export const Route = createFileRoute("/_public/contact")({
  head: () => ({ meta: [{ title: "Contact — TradeIQ AI" }, { name: "description", content: "Get in touch with the TradeIQ AI team." }] }),
  component: Contact,
});

function Contact() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">Let's talk</h1>
      <p className="mt-4 text-lg text-muted-foreground">Sales, partnerships, or support — we'll get back within one business day.</p>
      <div className="mt-12 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4">
          {[
            { icon: Mail, label: "Email", value: "hello@tradeiq.ai" },
            { icon: MessageSquare, label: "Live chat", value: "24/7 in-app" },
            { icon: Building2, label: "HQ", value: "London · New York" },
          ].map((c) => (
            <Card key={c.label} className="p-5 flex items-start gap-4">
              <div className="h-10 w-10 shrink-0 rounded-lg bg-primary/15 text-primary grid place-items-center">
                <c.icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">{c.label}</div>
                <div className="font-medium">{c.value}</div>
              </div>
            </Card>
          ))}
        </div>
        <Card className="p-6 lg:col-span-2">
          <form className="grid gap-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5"><Label>Name</Label><Input placeholder="Jane Doe" /></div>
              <div className="space-y-1.5"><Label>Email</Label><Input type="email" placeholder="jane@example.com" /></div>
            </div>
            <div className="space-y-1.5"><Label>Subject</Label><Input placeholder="What's this about?" /></div>
            <div className="space-y-1.5"><Label>Message</Label><Textarea placeholder="Tell us a bit more…" rows={5} /></div>
            <Button className="gradient-primary text-white border-0 w-fit">Send message</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
