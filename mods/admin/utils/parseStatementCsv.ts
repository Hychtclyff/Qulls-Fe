export interface ParsedStatementRow {
  date: string;
  description: string;
  amount: number;
  type: 'income' | 'expense' | 'transfer';
  externalRef?: string | null;
  accountId?: number | null;
  accountName?: string | null;
}

function splitCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

function parseMoney(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw
    .replace(/rp|idr/gi, '')
    .replace(/\s+/g, '')
    .replace(/[.,]\d{2}$/, '')
    .replace(/[^0-9-]/g, '');
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

function parseStatementDate(raw: string | undefined): string {
  if (!raw) return new Date().toISOString().slice(0, 10);
  const trimmed = raw.trim();
  const ymdMatch = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(trimmed);
  if (ymdMatch) {
    return `${ymdMatch[1]}-${ymdMatch[2].padStart(2, '0')}-${ymdMatch[3].padStart(2, '0')}`;
  }
  const dmyMatch = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/.exec(trimmed);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2].padStart(2, '0')}-${dmyMatch[1].padStart(2, '0')}`;
  }
  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

export function parseStatementCsv(csvText: string): ParsedStatementRow[] {
  const lines = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  // Find header row (first row containing date/description/amount keywords)
  let headerIdx = 0;
  for (let i = 0; i < Math.min(lines.length, 10); i += 1) {
    const low = lines[i].toLowerCase();
    if (
      (low.includes('tanggal') || low.includes('date') || low.includes('waktu')) &&
      (low.includes('nominal') ||
        low.includes('amount') ||
        low.includes('debit') ||
        low.includes('kredit') ||
        low.includes('jumlah') ||
        low.includes('keterangan') ||
        low.includes('description'))
    ) {
      headerIdx = i;
      break;
    }
  }

  const headerLine = lines[headerIdx];
  const delimiter =
    (headerLine.match(/;/g)?.length ?? 0) > (headerLine.match(/,/g)?.length ?? 0)
      ? ';'
      : ',';
  const headers = splitCsvLine(headerLine, delimiter).map((h) => h.toLowerCase());

  const findCol = (patterns: string[]) =>
    headers.findIndex((h) => patterns.some((p) => h.includes(p)));

  const dateCol = findCol(['tanggal', 'date', 'waktu', 'tgl']);
  const descCol = findCol([
    'keterangan',
    'deskripsi',
    'description',
    'uraian',
    'detail',
    'merchant',
    'berita',
    'remark',
    'metode pembayaran',
    'transaksi',
  ]);
  const methodCol = findCol(['metode pembayaran', 'metode', 'method']);
  const refCol = findCol(['id transaksi', 'no reff', 'ref']);
  const statusCol = findCol(['status']);
  const amountCol = findCol(['nominal', 'jumlah', 'amount', 'nilai', 'total']);
  const debitCol = findCol(['debit', 'keluar', 'pengeluaran', 'debet']);
  const creditCol = findCol(['kredit', 'credit', 'masuk', 'pemasukan']);
  const typeCol = findCol(['tipe', 'type', 'mutasi', 'jenis', 'db/cr', 'd/k']);

  const rows: ParsedStatementRow[] = [];

  for (let i = headerIdx + 1; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i], delimiter);
    if (cols.length < 2) continue;

    if (statusCol >= 0) {
      const statusVal = (cols[statusCol] ?? '').toLowerCase();
      if (/\b(gagal|failed|batal|cancelled|expired|kadaluarsa)\b/.test(statusVal)) {
        continue;
      }
    }

    const baseDesc =
      (descCol >= 0 ? cols[descCol] : cols[1])?.trim() || 'Mutasi Rekening';
    const methodPart =
      methodCol >= 0 && methodCol !== descCol && cols[methodCol]?.trim()
        ? ` (${cols[methodCol].trim()})`
        : '';
    const rawRef = refCol >= 0 ? cols[refCol]?.trim() : '';
    const refPart = rawRef ? ` [${rawRef}]` : '';
    const externalRef = rawRef ? `csv:${rawRef}` : null;
    const description = `${baseDesc}${methodPart}${refPart}`.trim();
    const date = parseStatementDate(dateCol >= 0 ? cols[dateCol] : cols[0]);

    let amount = 0;
    let type: 'income' | 'expense' | 'transfer' = 'expense';

    if (debitCol >= 0 || creditCol >= 0) {
      const debitVal = Math.abs(parseMoney(debitCol >= 0 ? cols[debitCol] : undefined));
      const creditVal = Math.abs(parseMoney(creditCol >= 0 ? cols[creditCol] : undefined));
      if (creditVal > 0 && debitVal === 0) {
        amount = creditVal;
        type = 'income';
      } else if (debitVal > 0) {
        amount = debitVal;
        type = 'expense';
      }
    } else if (amountCol >= 0) {
      const rawVal = parseMoney(cols[amountCol]);
      const typeRaw = (typeCol >= 0 ? cols[typeCol] : '').toLowerCase();
      if (
        rawVal > 0 &&
        /\b(cr|credit|kredit|masuk|income|in|\+)\b/.test(typeRaw)
      ) {
        amount = rawVal;
        type = 'income';
      } else if (rawVal < 0) {
        amount = Math.abs(rawVal);
        type = 'expense';
      } else {
        amount = Math.abs(rawVal);
        type = /\b(cr|credit|kredit|masuk|income|in)\b/.test(typeRaw)
          ? 'income'
          : 'expense';
      }
    }

    if (amount >= 100) {
      rows.push({
        date,
        description: description.slice(0, 480),
        amount,
        type,
        externalRef,
      });
    }
  }

  return rows;
}
