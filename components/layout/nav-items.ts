import { LayoutGrid, Users, Mail } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/spaces", label: "Spaces", icon: LayoutGrid },
  { href: "/persons", label: "Persons", icon: Users },
  { href: "/invites", label: "Invites", icon: Mail },
] as const;
