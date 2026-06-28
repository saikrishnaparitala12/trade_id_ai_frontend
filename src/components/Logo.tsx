import { Link } from "@tanstack/react-router";
import { TrendingUp } from "lucide-react";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-2 font-bold ${className}`}>
      <span className="grid h-8 w-8 place-items-center rounded-lg gradient-primary text-white shadow-lg">
        <TrendingUp className="h-4 w-4" />
      </span>
      <span className="text-lg tracking-tight">
        Trade<span className="text-gradient">IQ</span> AI
      </span>
    </Link>
  );
}
