"use client";

import { useRef, useState } from "react";
import type { ActionResult } from "@/types/actions";

export function useFormAction(action: (formData: FormData) => Promise<ActionResult>) {
  const [isLoading, setIsLoading] = useState(false);
  const [response, setResponse] = useState<ActionResult | null>(null);
  const inFlight = useRef(false);

  const run = async (formData: FormData): Promise<ActionResult | null> => {
    if (inFlight.current) return null; // evita el doble envío
    inFlight.current = true;
    setIsLoading(true);
    try {
      const result = await action(formData);
      setResponse(result);
      return result;
    } catch {
      const result: ActionResult = { success: false, code: "UNKNOWN" };
      setResponse(result);
      return result;
    } finally {
      inFlight.current = false;
      setIsLoading(false);
    }
  };

  return { run, isLoading, response };
}
