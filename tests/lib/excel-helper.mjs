import ExcelJS from 'exceljs';
import fs from 'node:fs';
import path from 'node:path';

export const THEME = {
  primaryDark: 'FF4D2680',
  primary: 'FF7D52D9',
  primarySoft: 'FFF3ECFF',
  border: 'FFD9CCF2',
  textDark: 'FF2E1959',
  textMuted: 'FF64748B',
  white: 'FFFFFFFF',
  zebra: 'FFFAF7FF',
  passBg: 'FFDCFCE7',
  passText: 'FF166534',
  failBg: 'FFFEE2E2',
  failText: 'FF991B1B',
  warnBg: 'FFFEF3C7',
  warnText: 'FF92400E',
  infoBg: 'FFE0F2FE',
  infoText: 'FF075985',
  skipBg: 'FFF1F5F9',
  skipText: 'FF475569',
  criticalBg: 'FFFECACA',
  criticalText: 'FF7F1D1D',
  highBg: 'FFFFEDD5',
  highText: 'FF9A3412',
  mediumBg: 'FFFEF9C3',
  mediumText: 'FF854D0E',
  lowBg: 'FFE0F2FE',
  lowText: 'FF075985',
};

const THIN_BORDER = {
  top: { style: 'thin', color: { argb: THEME.border } },
  left: { style: 'thin', color: { argb: THEME.border } },
  bottom: { style: 'thin', color: { argb: THEME.border } },
  right: { style: 'thin', color: { argb: THEME.border } },
};

export function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
  return dirPath;
}

export function createWorkbook(title) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'OvaCare QA Automation';
  workbook.created = new Date();
  workbook.modified = new Date();
  workbook.title = title;
  return workbook;
}

export function styleTitleBanner(sheet, title, subtitle, colCount) {
  sheet.mergeCells(1, 1, 1, colCount);
  const titleCell = sheet.getCell(1, 1);
  titleCell.value = title;
  titleCell.font = { name: 'Calibri', size: 16, bold: true, color: { argb: THEME.white } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.primaryDark } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  sheet.getRow(1).height = 34;

  sheet.mergeCells(2, 1, 2, colCount);
  const subCell = sheet.getCell(2, 1);
  subCell.value = subtitle;
  subCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: THEME.textDark } };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.primarySoft } };
  subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  sheet.getRow(2).height = 20;
}

export function addSummaryTable(sheet, startRow, rows, headerLabel = 'Metric', valueLabel = 'Value') {
  const headerRow = sheet.getRow(startRow);
  headerRow.getCell(1).value = headerLabel;
  headerRow.getCell(2).value = valueLabel;
  for (let c = 1; c <= 2; c++) {
    const cell = headerRow.getCell(c);
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.primary } };
    cell.border = THIN_BORDER;
    cell.alignment = { vertical: 'middle', horizontal: c === 1 ? 'left' : 'right', indent: 1 };
  }
  headerRow.height = 24;

  rows.forEach(([label, value, badge], idx) => {
    const r = sheet.getRow(startRow + 1 + idx);
    const labelCell = r.getCell(1);
    const valueCell = r.getCell(2);
    labelCell.value = label;
    valueCell.value = value;

    const bg = idx % 2 === 1 ? THEME.zebra : THEME.white;
    labelCell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.textDark } };
    labelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
    labelCell.border = THIN_BORDER;
    labelCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };

    valueCell.font = { name: 'Calibri', size: 11, bold: Boolean(badge), color: { argb: THEME.textDark } };
    valueCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
    valueCell.border = THIN_BORDER;
    valueCell.alignment = { vertical: 'middle', horizontal: 'right', indent: 1 };

    if (badge) {
      applyBadgeStyle(valueCell, badge);
    }
    r.height = 22;
  });

  sheet.getColumn(1).width = 34;
  sheet.getColumn(2).width = 44;
}

export function applyBadgeStyle(cell, statusOrSeverity) {
  const key = String(statusOrSeverity || '').toUpperCase();
  const map = {
    PASS: [THEME.passBg, THEME.passText],
    PASSED: [THEME.passBg, THEME.passText],
    OK: [THEME.passBg, THEME.passText],
    YES: [THEME.passBg, THEME.passText],
    FAIL: [THEME.failBg, THEME.failText],
    FAILED: [THEME.failBg, THEME.failText],
    ERROR: [THEME.failBg, THEME.failText],
    SKIP: [THEME.skipBg, THEME.skipText],
    SKIPPED: [THEME.skipBg, THEME.skipText],
    WARN: [THEME.warnBg, THEME.warnText],
    WARNING: [THEME.warnBg, THEME.warnText],
    CRITICAL: [THEME.criticalBg, THEME.criticalText],
    HIGH: [THEME.highBg, THEME.highText],
    MEDIUM: [THEME.mediumBg, THEME.mediumText],
    LOW: [THEME.lowBg, THEME.lowText],
    INFO: [THEME.infoBg, THEME.infoText],
  };

  const style = map[key];
  if (!style) return;
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: style[0] } };
  cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: style[1] } };
  cell.alignment = { vertical: 'middle', horizontal: 'center' };
}

export function addDataTable(sheet, columns, rows, options = {}) {
  const headerRowIndex = options.headerRowIndex || 1;
  const headerRow = sheet.getRow(headerRowIndex);

  columns.forEach((col, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = col.header;
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: THEME.white } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: THEME.primary } };
    cell.alignment = { vertical: 'middle', horizontal: col.align || 'left', wrapText: true };
    cell.border = THIN_BORDER;
    sheet.getColumn(i + 1).width = col.width || 18;
  });
  headerRow.height = 26;

  rows.forEach((rowObj, rIdx) => {
    const row = sheet.getRow(headerRowIndex + 1 + rIdx);
    const baseBg = rIdx % 2 === 1 ? THEME.zebra : THEME.white;
    let maxLines = 1;

    columns.forEach((col, cIdx) => {
      const cell = row.getCell(cIdx + 1);
      const val = rowObj[col.key] ?? '';
      cell.value = val;
      cell.font = { name: 'Calibri', size: 10, color: { argb: THEME.textDark } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: baseBg } };
      cell.border = THIN_BORDER;
      cell.alignment = {
        vertical: 'top',
        horizontal: col.align || 'left',
        wrapText: col.wrap !== false,
      };
      if (col.numFmt) {
        cell.numFmt = col.numFmt;
      }
      if (col.badge) {
        applyBadgeStyle(cell, val);
      }
      if (typeof val === 'string' && col.width) {
        const approxLines = val
          .split('\n')
          .reduce((acc, line) => acc + Math.max(1, Math.ceil(line.length / Math.max(col.width - 2, 8))), 0);
        if (approxLines > maxLines) maxLines = approxLines;
      }
    });

    row.height = Math.min(Math.max(20, maxLines * 14 + 4), 120);
  });

  if (options.autoFilter !== false && rows.length > 0) {
    sheet.autoFilter = {
      from: { row: headerRowIndex, column: 1 },
      to: { row: headerRowIndex + rows.length, column: columns.length },
    };
  }

  sheet.views = [{ state: 'frozen', ySplit: headerRowIndex }];
}

export async function saveWorkbook(workbook, outputPath) {
  ensureDir(path.dirname(outputPath));
  await workbook.xlsx.writeFile(outputPath);
  return outputPath;
}

export function writeJsonSummary(outputPath, data) {
  ensureDir(path.dirname(outputPath));
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf8');
  return outputPath;
}
