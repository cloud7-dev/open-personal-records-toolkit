const amountPattern = /[-+]?\d[\d,]*(?:\.\d+)?\s*(?:원|krw)?/i;

const parseSettlement = (lines) => {
  const rows = [["name", "amount", "memo", "status", "source_line"]];
  for (const line of lines) {
    const amount = line.match(amountPattern)?.[0] ?? "";
    const status = /(완료|입금|보냄|paid)/i.test(line)
      ? "완료"
      : /(미납|대기|요청|unpaid|pending)/i.test(line)
        ? "미납"
        : "";
    const withoutAmount = line.replace(amountPattern, "").replace(/카톡\s*정산/g, "").trim();
    const pieces = withoutAmount.split(/\s+/).filter(Boolean);
    if (!amount && !pieces[0]) continue;
    rows.push([pieces[0] ?? "", amount.replace(/[^\d.+-]/g, ""), pieces.slice(1).join(" "), status, line]);
  }
  return rows;
};

const rows = parseSettlement([
  "민수 점심 18,000원 완료",
  "지연 커피 6,500원 미납",
  "현우 택시비 12,400원 완료"
]);

if (rows.length !== 4) {
  throw new Error(`Expected 4 rows, got ${rows.length}`);
}

const total = rows.slice(1).reduce((sum, row) => sum + Number(row[1]), 0);
if (total !== 36900) {
  throw new Error(`Expected total 36900, got ${total}`);
}

console.log("smoke ok: settlement parser produced 3 rows and total 36900");
