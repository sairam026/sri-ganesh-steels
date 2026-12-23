import type { MemberTransactionRow } from "@/core/services/shopService";
import { formatDateWithTime, formatLocalYMD } from "@/shared/types/loyalty";

export interface SalesExportSummary {
  amount: number;
  paid: number;
  due: number;
  bags: number;
  commission: number;
}

interface SalesExportParams {
  rows: MemberTransactionRow[];
  summary: SalesExportSummary;
  periodSlug: string;
  periodLabel: string;
  roleSlug: string;
  roleLabel: string;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeHtml(value: string | number): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Downloads filtered sales report rows as a UTF-8 BOM CSV file compatible with Excel.
 */
export function exportSalesReportCsv({
  rows,
  summary,
  periodSlug,
  periodLabel,
  roleSlug,
  roleLabel,
}: SalesExportParams): void {
  const lines: string[] = [
    ["Sri Ganesh Steels & Cement — Sales Report"].map(escapeCsvCell).join(","),
    [`Period: ${periodLabel}`, `Customer Type: ${roleLabel}`, `Total Bills: ${rows.length}`]
      .map(escapeCsvCell)
      .join(","),
    "",
    [
      "Date & Time",
      "Name",
      "Mobile",
      "Member Type",
      "Items",
      "Other Item",
      "Bags/Units",
      "Amount (INR)",
      "Paid (INR)",
      "Due (INR)",
      "Payment",
      "8% Comm. (INR)",
    ]
      .map(escapeCsvCell)
      .join(","),
  ];

  for (const tx of rows) {
    const txDue = Math.max(0, tx.dueAmount ?? 0);
    const txPaid = Math.max(0, tx.paidAmount ?? Math.max(0, tx.amount - txDue));
    lines.push(
      [
        formatDateWithTime(tx.date, tx.createdAt),
        tx.memberName,
        tx.memberPhone,
        tx.memberRole,
        tx.itemSummary,
        tx.otherItemName || "-",
        tx.bags,
        tx.amount,
        txPaid,
        txDue,
        tx.paymentMethod || "-",
        tx.commissionEarned ?? 0,
      ]
        .map(escapeCsvCell)
        .join(","),
    );
  }

  lines.push("");
  lines.push(
    [
      "TOTAL",
      "",
      "",
      "",
      `${rows.length} Bills`,
      "",
      summary.bags,
      summary.amount,
      summary.paid,
      summary.due,
      "",
      summary.commission,
    ]
      .map(escapeCsvCell)
      .join(","),
  );

  const csvContent = "\uFEFF" + lines.join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const todayStamp = formatLocalYMD();
  link.href = url;
  link.download = `sri-ganesh-sales-${periodSlug}-${roleSlug}-${todayStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Opens a clean bilingual printable report window so the owner can Save as PDF or Print.
 */
export function exportSalesReportPdf({
  rows,
  summary,
  periodLabel,
  roleLabel,
}: SalesExportParams): boolean {
  const win = window.open("", "_blank", "width=960,height=720");
  if (!win) return false;

  const tableRowsHtml = rows
    .map((tx) => {
      const txDue = Math.max(0, tx.dueAmount ?? 0);
      const txPaid = Math.max(
        0,
        tx.paidAmount ?? Math.max(0, tx.amount - txDue),
      );
      return `
      <tr>
        <td>${escapeHtml(formatDateWithTime(tx.date, tx.createdAt))}</td>
        <td>
          <strong>${escapeHtml(tx.memberName)}</strong><br/>
          <span class="muted">${escapeHtml(tx.memberPhone)}</span>
        </td>
        <td><span class="role">${escapeHtml(tx.memberRole)}</span></td>
        <td>${escapeHtml(tx.itemSummary)}</td>
        <td>${escapeHtml(tx.otherItemName || "—")}</td>
        <td class="num">${escapeHtml(tx.bags)}</td>
        <td class="num"><strong>₹${escapeHtml(tx.amount.toLocaleString("en-IN"))}</strong></td>
        <td class="num" style="color:#059669;">₹${escapeHtml(txPaid.toLocaleString("en-IN"))}</td>
        <td class="num" style="color:${txDue > 0 ? "#DC2626" : "#64748B"};">₹${escapeHtml(txDue.toLocaleString("en-IN"))}</td>
        <td>${escapeHtml(tx.paymentMethod || "—")}</td>
        <td class="num comm">${
          tx.commissionEarned > 0
            ? `₹${escapeHtml(tx.commissionEarned.toLocaleString("en-IN"))}`
            : "—"
        }</td>
      </tr>`;
    })
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Sri Ganesh Steels &amp; Cement — Sales Report (${escapeHtml(periodLabel)})</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Telugu:wght@400;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Plus Jakarta Sans', 'Noto Sans Telugu', sans-serif;
      color: #0F172A;
      padding: 24px;
      font-size: 12px;
      line-height: 1.45;
    }
    .header {
      border-bottom: 2px solid #0F294A;
      padding-bottom: 12px;
      margin-bottom: 16px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 12px;
    }
    .header h1 { font-size: 18px; color: #0F294A; }
    .header p { font-size: 11px; color: #475569; margin-top: 2px; }
    .meta { text-align: right; font-size: 11px; color: #334155; }
    .kpis {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-bottom: 16px;
    }
    .kpi {
      border: 1px solid #CBD5E1;
      border-radius: 8px;
      padding: 10px;
      background: #F8FAFC;
    }
    .kpi span { display: block; font-size: 10px; color: #64748B; font-weight: 700; text-transform: uppercase; }
    .kpi strong { display: block; font-size: 15px; color: #0F294A; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 1px solid #CBD5E1; padding: 7px 8px; text-align: left; vertical-align: top; }
    th { background: #0F294A; color: #FFFFFF; font-size: 11px; font-weight: 700; }
    tr:nth-child(even) td { background: #F8FAFC; }
    .num { text-align: right; white-space: nowrap; }
    .comm { color: #DB2777; font-weight: 700; }
    .muted { color: #64748B; font-size: 10px; }
    .role { text-transform: capitalize; font-weight: 700; font-size: 11px; }
    @media print {
      body { padding: 0; }
      @page { margin: 12mm; }
    }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <h1>Sri Ganesh Steels &amp; Cement — Sales Report</h1>
      <p>Period: <strong>${escapeHtml(periodLabel)}</strong> &nbsp;|&nbsp; Customer Type: <strong>${escapeHtml(roleLabel)}</strong></p>
    </div>
    <div class="meta">
      Generated: ${escapeHtml(new Date().toLocaleString("en-IN"))}
    </div>
  </div>

  <div class="kpis">
    <div class="kpi"><span>Total Sales</span><strong>₹${escapeHtml(summary.amount.toLocaleString("en-IN"))}</strong></div>
    <div class="kpi"><span>Bags / Units Sold</span><strong>${escapeHtml(summary.bags)}</strong></div>
    <div class="kpi"><span>Total Bills</span><strong>${escapeHtml(rows.length)}</strong></div>
    <div class="kpi"><span>8% Painter Comm.</span><strong>₹${escapeHtml(summary.commission.toLocaleString("en-IN"))}</strong></div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Date &amp; Time</th>
        <th>Customer / Member</th>
        <th>Type</th>
        <th>Items</th>
        <th>Other Item</th>
        <th class="num">Bags/Units</th>
        <th class="num">Amount</th>
        <th class="num">Paid</th>
        <th class="num">Due</th>
        <th>Payment</th>
        <th class="num">8% Comm.</th>
      </tr>
    </thead>
    <tbody>
      ${tableRowsHtml}
    </tbody>
  </table>

  <script>
    window.addEventListener("load", function () {
      setTimeout(function () { window.print(); }, 300);
    });
  </script>
</body>
</html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
  return true;
}
