import { LayoutGrid, Users } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/spaces", label: "Spaces", icon: LayoutGrid },
  { href: "/persons", label: "Persons", icon: Users },
] as const;
