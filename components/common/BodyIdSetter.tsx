"use client";

import { parsePathname } from "@/lib/routes";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export default function BodyIdSetter() {
  const { internalPath, path } = parsePathname(usePathname());
  const route = internalPath ?? path;
  const slug = route === "/" ? "home" : route.slice(1).replace(/\//g, "-");

  useEffect(() => {
    document.body.id = slug;
  }, [slug]);

  return null;
}
