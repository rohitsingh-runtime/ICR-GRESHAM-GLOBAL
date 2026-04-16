import ActivityForm from "@/components/activity/activity-form";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewActivityPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/icr" className="btn-secondary px-3 py-2">
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-xl font-bold" style={{ color: "#000000" }}>Log Activity</h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Record today&apos;s field activities
          </p>
        </div>
      </div>
      <ActivityForm mode="create" />
    </div>
  );
}
