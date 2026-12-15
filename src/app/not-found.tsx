import Link from "next/link";
import { primaryButton } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col">
      <div className="my-auto text-center">
        <p className="text-lg font-semibold text-slate-900">We cannot find that page.</p>
        <p className="mt-2 text-sm text-slate-600">It may have moved. Nothing is lost.</p>
        <Link href="/" className={`${primaryButton} mt-6 py-4`}>
          Go to Home
        </Link>
      </div>
    </div>
  );
}
