"use client";

import { useLinkStatus } from "next/link";

export default function NavigationHint() {
  const { pending } = useLinkStatus();
  return pending ? <span aria-hidden className="navigation-hint" /> : null;
}
