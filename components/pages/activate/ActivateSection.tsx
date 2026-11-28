import { CircleCheck } from "lucide-react";
import type { Dictionary } from "@/types/dictionary";

// Componente de servidor: la activación ya se hizo en la página, aquí solo se muestra el resultado
export default function ActivateSection({
  dict,
  success,
}: {
  dict: Dictionary["ActivatePage"];
  success: boolean;
}) {
  return (
    <div className="container mx-auto px-4 overflow-hidden min-h-125 flex flex-col items-center justify-center">
      {success ? (
        <div className="bg-green-500 text-white p-4 flex flex-row items-center justify-center gap-4 w-full">
          <CircleCheck size={60} />
          <p className="text-xl" dangerouslySetInnerHTML={{ __html: dict.success }} />
        </div>
      ) : (
        <div className="bg-red-500 text-white p-4 flex flex-row items-center justify-center gap-4 w-full">
          <p className="text-xl" dangerouslySetInnerHTML={{ __html: dict.failure }} />
        </div>
      )}
    </div>
  );
}
