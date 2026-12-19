import {
  Briefcase,
  Calculator,
  Code2,
  FileText,
  GraduationCap,
  HeartHandshake,
  Landmark,
  PenLine,
  Store,
  Wrench,
} from "lucide-react";

const ICONS = {
  Calculator,
  Briefcase,
  Code2,
  GraduationCap,
  Landmark,
  FileText,
  PenLine,
  HeartHandshake,
  Store,
} as const;

export function CategoryIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICONS[name as keyof typeof ICONS] ?? Wrench;
  return <Icon className={className} aria-hidden="true" />;
}
