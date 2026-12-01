import { COMPANY } from "@/lib/company";
import type { Invoice } from "@/lib/types";

function formatDate(value: string | null): string {
  if (!value) return "";
  const d = new Date(value + "T00:00:00");
  if (Number.isNaN(d.getTime())) return value;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function formatMoney(value: number): string {
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// Same "shrink to fit one page" logic as the classic template, tuned for this
// layout's slightly taller header/footer.
const ITEMS_AREA_MM = 92;
const TABLE_HEADER_MM = 13;
const DESIGNED_ROW_MM = 16;
const MIN_ROW_MM = 7;
const MIN_FONT_PX = 9;
const BASE_FONT_PX = 11.5;

function getTableSizing(itemCount: number) {
  if (itemCount <= 0) {
    return { rowMm: DESIGNED_ROW_MM, headerMm: TABLE_HEADER_MM, fontPx: BASE_FONT_PX };
  }
  const available = ITEMS_AREA_MM - TABLE_HEADER_MM;
  const fitRowMm = available / itemCount;
  const rowMm = Math.max(MIN_ROW_MM, Math.min(DESIGNED_ROW_MM, fitRowMm));
  const scale = rowMm / DESIGNED_ROW_MM;
  const fontPx = Math.max(MIN_FONT_PX, Math.round(BASE_FONT_PX * scale * 10) / 10);
  const headerMm = rowMm < DESIGNED_ROW_MM ? Math.max(9, TABLE_HEADER_MM * scale) : TABLE_HEADER_MM;
  return { rowMm, headerMm, fontPx };
}

export function InvoiceDocumentModern({ invoice }: { invoice: Invoice }) {
  const { rowMm, headerMm, fontPx } = getTableSizing(invoice.invoice_items.length);

  return (
    <div
      id="invoice"
      className="mx-auto min-h-[297mm] w-[210mm] bg-white text-black shadow-xl print:min-h-0 print:w-full print:shadow-none font-[family-name:var(--font-geist-sans)] antialiased"
    >
      {/* Accent header band */}
      <div className="flex items-center justify-between bg-indigo-600 px-[10mm] py-[7mm] text-white print:bg-indigo-600">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-indigo-600">
            KC
          </div>
          <div>
            <h2 className="text-[18px] font-bold leading-5">{COMPANY.name}</h2>
            <p className="text-[11px] text-indigo-100">{COMPANY.city}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[11px] uppercase tracking-[2px] text-indigo-100">Invoice</p>
          <p className="text-[20px] font-bold leading-6">#{invoice.invoice_no}</p>
          <p className="text-[11px] text-indigo-100">{formatDate(invoice.invoice_date)}</p>
        </div>
      </div>

      <div className="px-[10mm] pb-[8mm] pt-[6mm]">
        {/* Seller details + Order meta */}
        <div className="grid grid-cols-[55%_45%] gap-4">
          <div className="space-y-0.5 text-[10.5px] leading-[1.55] text-gray-600">
            <p>GST NO.: {COMPANY.gstNo}</p>
            <p>{COMPANY.stateCode}</p>
            <p>E-mail: {COMPANY.email}</p>
            <p>Mobile No: {COMPANY.mobiles}</p>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-lg bg-slate-50 p-3 text-[10.5px]">
            <div>
              <p className="text-gray-500">Order No.</p>
              <p className="font-semibold">{invoice.order_no || "—"}</p>
            </div>
            <div>
              <p className="text-gray-500">Terms of Payment</p>
              <p className="font-semibold">{invoice.terms_of_payment || "—"}</p>
            </div>
          </div>
        </div>

        {/* Bill To */}
        <div className="mt-4 flex items-center justify-between gap-3 border-l-4 border-indigo-600 bg-slate-50 px-4 py-3">
          <div>
            <p className="text-[10px] uppercase tracking-wide text-gray-500">Bill To</p>
            <p className="text-[13px] font-bold">{invoice.customer_name}</p>
            {invoice.customer_address && (
              <p className="text-[11px] font-medium text-gray-700">{invoice.customer_address}</p>
            )}
          </div>
          {invoice.customer_phone && (
            <div className="shrink-0 text-right">
              <p className="text-[10px] uppercase tracking-wide text-gray-500">Mobile No</p>
              <p className="text-[12px] font-semibold text-gray-800">{invoice.customer_phone}</p>
            </div>
          )}
        </div>

        {/* Items Table */}
        <div className="mt-4">
          <table className="w-full table-fixed border-collapse" style={{ fontSize: `${fontPx}px` }}>
            <thead>
              <tr className="bg-indigo-600 text-white" style={{ height: `${headerMm}mm` }}>
                <th className="w-[6%] rounded-l-md px-1 font-semibold">S.N</th>
                <th className="w-[48%] px-2 text-left font-semibold">Description</th>
                <th className="w-[14%] font-semibold">QTY</th>
                <th className="w-[20%] px-1 font-semibold">
                  <div>Rate</div>
                  <div className="text-[0.75em] font-normal text-indigo-100">(GST 18% Incl.)</div>
                </th>
                <th className="w-[12%] rounded-r-md px-1 font-semibold">Amount</th>
              </tr>
            </thead>

            <tbody>
              {invoice.invoice_items.map((item, idx) => (
                <tr
                  key={item.id}
                  style={{ height: `${rowMm}mm` }}
                  className={idx % 2 === 1 ? "bg-slate-50" : undefined}
                >
                  <td className="border-b border-slate-200 text-center text-gray-500">{item.sno}</td>
                  <td className="border-b border-slate-200 px-2">
                    {item.description}
                    {item.item_serial && (
                      <span className="block text-[0.85em] text-gray-500">
                        (S.NO- {item.item_serial})
                      </span>
                    )}
                  </td>
                  <td className="border-b border-slate-200 text-center">{item.qty}</td>
                  <td className="border-b border-slate-200 px-1 text-right">{formatMoney(item.rate)}</td>
                  <td className="border-b border-slate-200 px-1 text-right font-semibold">
                    {formatMoney(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Amount in Words and Total */}
        <div className="mt-4 flex items-stretch gap-4">
          <div className="flex-1 rounded-lg border border-slate-200 p-3">
            <p className="text-[10px] uppercase tracking-wide text-gray-500">Amount in words</p>
            <p className="mt-1 text-[11px] font-bold">{invoice.amount_in_words}</p>
          </div>

          <div className="flex w-[55mm] shrink-0 flex-col items-center justify-center rounded-lg bg-indigo-600 p-3 text-white">
            <p className="text-[10px] uppercase tracking-wide text-indigo-100">Grand Total</p>
            <p className="text-[22px] font-bold leading-tight">₹{formatMoney(invoice.total_amount)}</p>
          </div>
        </div>

        {/* Declaration and Signature */}
        <div className="mt-4 grid grid-cols-[62%_38%] gap-4">
          <div className="rounded-lg border border-slate-200 p-3">
            <p className="text-[10.5px] leading-[1.5] text-gray-600">
              We declare that this invoice shows the actual price of the goods described
              and that all particulars are true and correct.
            </p>

            <div className="mt-2 space-y-0.5 text-[10px] text-gray-700">
              <p>
                <strong>Bank of Baroda A/c. No:</strong> {COMPANY.accountNo}
              </p>
              <p>
                <strong>IFSC Code:</strong> {COMPANY.ifsc}
              </p>
              <p>
                <strong>PAN NO.:</strong> {COMPANY.panNo}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-slate-200 p-3 text-center">
            <p className="text-[11px]">
              For <strong>{COMPANY.name}</strong>
            </p>
            <div className="mx-1 border-b border-dotted border-slate-400" />
            <p className="text-[11px] text-gray-600">Authorised Signatory</p>
          </div>
        </div>
      </div>
    </div>
  );
}
