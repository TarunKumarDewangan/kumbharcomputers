"use client";

import { useState } from "react";
import { InvoiceDocument } from "@/components/InvoiceDocument";
import { InvoiceDocumentModern } from "@/components/InvoiceDocumentModern";
import type { Invoice } from "@/lib/types";

type Design = "classic" | "modern";

export function InvoiceViewer({ invoice }: { invoice: Invoice }) {
  const [design, setDesign] = useState<Design>("classic");

  return (
    <>
      <div className="mx-auto mb-3 flex max-w-[210mm] items-center justify-center gap-2 px-4 print:hidden">
        <span className="text-xs font-medium text-slate-500">Print design:</span>
        <div className="inline-flex rounded-lg border border-slate-300 bg-white p-0.5 shadow-sm">
          <DesignOption label="Classic" active={design === "classic"} onClick={() => setDesign("classic")} />
          <DesignOption label="Modern" active={design === "modern"} onClick={() => setDesign("modern")} />
        </div>
      </div>

      <div className="overflow-x-auto px-4 print:overflow-visible print:px-0 sm:px-0">
        {design === "classic" ? (
          <InvoiceDocument invoice={invoice} />
        ) : (
          <InvoiceDocumentModern invoice={invoice} />
        )}
      </div>
    </>
  );
}

function DesignOption({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
        active ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 hover:bg-slate-100"
      }`}
    >
      {label}
    </button>
  );
}
