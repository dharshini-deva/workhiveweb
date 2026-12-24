import ExcelJS from 'exceljs';
import fs from 'node:fs';
import path from 'node:path';

export const WORKHIVE_COLORS = {
  yellow: 'FFFDB913',
  yellowSoft: 'FFFFF8E1',
  dark: 'FF222222',
  muted: 'FF4A4A4A',
  white: 'FFFFFFFF',
  border: 'FFE5E5E5',
  passBg: 'FFE8F5E9',
  passText: 'FF1B5E20',
  failBg: 'FFFFEBEE',
  failText: 'FFB71C1C',
  warnBg: 'FFFFF3CD',
  warnText: 'FF7A5200',
  infoBg: 'FFE3F2FD',
  infoText: 'FF0D47A1',
};

export function ensureReportsDir(reportsDir) {
  fs.mkdirSync(reportsDir, { recursive: true });
  return reportsDir;
}

export function createStyledWorkbook(creator = 'WorkHive QA Suite') {
  const wb = new ExcelJS.Workbook();
  wb.creator = creator;
  wb.created = new Date();
  wb.modified = new Date();
  return wb;
}

export function styleTitleBanner(sheet, title, subtitle, columnCount) {
  const endCol = Math.max(columnCount, 1);
  sheet.mergeCells(1, 1, 1, endCol);
  const titleCell = sheet.getCell(1, 1);
  titleCell.value = title;
  titleCell.font = { name: 'Calibri', size: 16, bold: true, color: { argb: WORKHIVE_COLORS.dark } };
  titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: WORKHIVE_COLORS.yellow } };
  titleCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  sheet.getRow(1).height = 32;

  sheet.mergeCells(2, 1, 2, endCol);
  const subCell = sheet.getCell(2, 1);
  subCell.value = subtitle;
  subCell.font = { name: 'Calibri', size: 10, italic: true, color: { argb: WORKHIVE_COLORS.muted } };
  subCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: WORKHIVE_COLORS.yellowSoft } };
  subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  sheet.getRow(2).height = 20;
}

export function addSummaryTable(sheet, startRow, metrics) {
  const headerRow = sheet.getRow(startRow);
  headerRow.getCell(1).value = 'Metric';
  headerRow.getCell(2).value = 'Value';
  for (let c = 1; c <= 2; c += 1) {
    const cell = headerRow.getCell(c);
    cell.font = { bold: true, color: { argb: WORKHIVE_COLORS.dark } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: WORKHIVE_COLORS.yellow } };
    cell.border = thinBorder();
    cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
  }
  headerRow.height = 22;

  metrics.forEach(([label, value], idx) => {
    const row = sheet.getRow(startRow + 1 + idx);
    row.getCell(1).value = label;
    row.getCell(2).value = value;
    row.getCell(1).font = { bold: true, color: { argb: WORKHIVE_COLORS.dark } };
    row.getCell(2).font = { color: { argb: WORKHIVE_COLORS.dark } };
    const bg = idx % 2 === 0 ? WORKHIVE_COLORS.white : WORKHIVE_COLORS.yellowSoft;
    for (let c = 1; c <= 2; c += 1) {
      const cell = row.getCell(c);
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
      cell.border = thinBorder();
      cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
    }
    row.height = 20;
  });

  sheet.getColumn(1).width = 32;
  sheet.getColumn(2).width = 48;
}

export function addDataTable(sheet, headerRowIdx, columns, rows, statusBadgeCallback) {
  const headerRow = sheet.getRow(headerRowIdx);
  columns.forEach((col, i) => {
    const cell = headerRow.getCell(i + 1);
    cell.value = col.header;
    cell.font = { bold: true, size: 11, color: { argb: WORKHIVE_COLORS.dark } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: WORKHIVE_COLORS.yellow } };
    cell.alignment = { vertical: 'middle', horizontal: col.align || 'left', wrapText: true };
    cell.border = thinBorder();
    sheet.getColumn(i + 1).width = col.width || 20;
  });
  headerRow.height = 26;

  rows.forEach((rowData, rIdx) => {
    const row = sheet.getRow(headerRowIdx + 1 + rIdx);
    const zebraBg = rIdx % 2 === 0 ? WORKHIVE_COLORS.white : 'FFFAFAFA';
    columns.forEach((col, cIdx) => {
      const cell = row.getCell(cIdx + 1);
      const val = rowData[col.key];
      cell.value = val ?? '';
      cell.font = { size: 10, color: { argb: WORKHIVE_COLORS.dark } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebraBg } };
      cell.alignment = { vertical: 'top', horizontal: col.align || 'left', wrapText: true };
      cell.border = thinBorder();
      if (col.numFmt) {
        cell.numFmt = col.numFmt;
      }
      if (statusBadgeCallback) {
        const badge = statusBadgeCallback(col.key, val, rowData);
        if (badge) {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: badge.bg } };
          cell.font = { size: 10, bold: true, color: { argb: badge.text } };
          cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        }
      }
    });
  });

  sheet.views = [{ state: 'frozen', ySplit: headerRowIdx }];
  sheet.autoFilter = {
    from: { row: headerRowIdx, column: 1 },
    to: { row: Math.max(headerRowIdx, headerRowIdx + rows.length), column: columns.length },
  };
}

export function severityBadge(key, value) {
  if (key !== 'severity') return null;
  const v = String(value || '').toUpperCase();
  if (v === 'CRITICAL' || v === 'HIGH') return { bg: WORKHIVE_COLORS.failBg, text: WORKHIVE_COLORS.failText };
  if (v === 'MEDIUM') return { bg: WORKHIVE_COLORS.warnBg, text: WORKHIVE_COLORS.warnText };
  if (v === 'LOW') return { bg: WORKHIVE_COLORS.infoBg, text: WORKHIVE_COLORS.infoText };
  return null;
}

export function statusBadge(key, value) {
  if (key !== 'status') return null;
  const v = String(value || '').toUpperCase();
  if (v === 'PASS' || v === 'PASSED' || v === 'OK') return { bg: WORKHIVE_COLORS.passBg, text: WORKHIVE_COLORS.passText };
  if (v === 'FAIL' || v === 'FAILED' || v === 'ERROR') return { bg: WORKHIVE_COLORS.failBg, text: WORKHIVE_COLORS.failText };
  if (v === 'SKIP' || v === 'SKIPPED' || v === 'WARN') return { bg: WORKHIVE_COLORS.warnBg, text: WORKHIVE_COLORS.warnText };
  return null;
}

export function thinBorder() {
  const side = { style: 'thin', color: { argb: WORKHIVE_COLORS.border } };
  return { top: side, left: side, bottom: side, right: side };
}

export function writeJsonSnapshot(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}
