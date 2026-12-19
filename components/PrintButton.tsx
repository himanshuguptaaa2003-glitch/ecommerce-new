"use client";

export default function PrintButton() {
  return (
    <button onClick={() => window.print()} className="btn-ghost !py-1.5 !px-4 text-sm no-print">
      🖨️ Print
    </button>
  );
}
