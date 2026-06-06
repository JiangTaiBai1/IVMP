import * as XLSX from 'xlsx';

const MAX_SHEET_NAME_LENGTH = 31;

export type CapturedCellValue = string | number | boolean | null;

export interface CapturedPageRow {
  [key: string]: CapturedCellValue;
}

export interface CapturedPageTable {
  name: string;
  headers: string[];
  rows: CapturedPageRow[];
  rowCount: number;
  source: 'api' | 'dom';
}

export interface CapturedPageData {
  pageTitle: string;
  pagePath: string;
  capturedAt: string;
  tables: CapturedPageTable[];
  totalRows: number;
  source: 'api' | 'dom';
  notes?: string[];
  analysisFile?: File;
}

const normalizeText = (value: string) => value.replace(/\s+/g, ' ').trim();

const getElementText = (element?: Element | null) => {
  if (!element) {
    return '';
  }

  return normalizeText((element as HTMLElement).innerText || element.textContent || '');
};

const isVisible = (element: Element) => {
  const htmlElement = element as HTMLElement;
  const style = window.getComputedStyle(htmlElement);

  if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
    return false;
  }

  return htmlElement.getClientRects().length > 0;
};

const sanitizeSheetName = (name: string, index: number, usedNames: Set<string>) => {
  const fallback = `表格${index + 1}`;
  const cleaned = (name || fallback).replace(/[\\/?*\[\]:]/g, ' ').trim() || fallback;
  let candidate = cleaned.slice(0, MAX_SHEET_NAME_LENGTH);
  let suffix = 1;

  while (usedNames.has(candidate)) {
    const suffixText = `-${suffix}`;
    const trimmedBase = cleaned.slice(0, MAX_SHEET_NAME_LENGTH - suffixText.length);
    candidate = `${trimmedBase}${suffixText}`;
    suffix += 1;
  }

  usedNames.add(candidate);
  return candidate;
};

const normalizeCellValue = (value: any): CapturedCellValue => {
  if (value === undefined || value === null) {
    return null;
  }

  if (typeof value === 'string') {
    return value;
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (Array.isArray(value) || typeof value === 'object') {
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }

  return String(value);
};

const collectHeadersFromRows = (rows: any[]) => {
  const headerSet = new Set<string>();

  rows.forEach((row) => {
    if (!row || typeof row !== 'object' || Array.isArray(row)) {
      return;
    }

    Object.keys(row).forEach((key) => {
      if (key) {
        headerSet.add(key);
      }
    });
  });

  return Array.from(headerSet);
};

export const createCapturedPageTable = (
  name: string,
  rawRows: any[],
  options?: {
    headers?: string[];
    source?: 'api' | 'dom';
  },
): CapturedPageTable => {
  const safeRows = Array.isArray(rawRows) ? rawRows : [];
  const headers = (options?.headers && options.headers.length > 0)
    ? options.headers
    : collectHeadersFromRows(safeRows);

  const normalizedRows = safeRows.map((row) => {
    if (row && typeof row === 'object' && !Array.isArray(row)) {
      return headers.reduce<CapturedPageRow>((acc, key) => {
        acc[key] = normalizeCellValue((row as Record<string, any>)[key]);
        return acc;
      }, {});
    }

    return {
      value: normalizeCellValue(row),
    };
  });

  return {
    name,
    headers: headers.length > 0 ? headers : ['value'],
    rows: normalizedRows,
    rowCount: normalizedRows.length,
    source: options?.source || 'api',
  };
};

const getTableName = (table: HTMLTableElement, index: number) => {
  const wrapper = table.closest('.ant-table-wrapper');
  const card = table.closest('.ant-card, .ant-pro-card, .ant-modal, section');
  const titleSelectors = [
    '.ant-card-head-title',
    '.ant-page-header-heading-title',
    '.ant-pro-page-container-warp-page-header .ant-page-header-heading-title',
    '.ant-tabs-tab-active',
    'h1',
    'h2',
    'h3',
  ];

  for (const selector of titleSelectors) {
    const element = wrapper?.closest('.ant-card, .ant-pro-card, .ant-modal, section')?.querySelector(selector)
      || card?.querySelector(selector)
      || document.querySelector(selector);
    const text = getElementText(element);
    if (text) {
      return `${text}-表格${index + 1}`;
    }
  }

  return `${document.title || '当前页面'}-表格${index + 1}`;
};

const extractHeaders = (table: HTMLTableElement) => {
  const headerCells = Array.from(table.querySelectorAll('thead th'));
  const headers = headerCells
    .map(cell => getElementText(cell))
    .filter(Boolean);

  if (headers.length > 0) {
    return headers;
  }

  const firstRowCells = Array.from(table.querySelectorAll('tr:first-child th, tr:first-child td'));
  return firstRowCells.map(cell => getElementText(cell)).filter(Boolean);
};

const extractRows = (table: HTMLTableElement, headerCount: number) => {
  const bodyRows = Array.from(table.querySelectorAll('tbody tr'));
  const rowSource = bodyRows.length > 0 ? bodyRows : Array.from(table.querySelectorAll('tr')).slice(1);

  return rowSource
    .filter(row => isVisible(row))
    .map(row => Array.from(row.querySelectorAll('td, th')).map(cell => getElementText(cell)))
    .filter(cells => cells.some(Boolean))
    .map(cells => {
      if (headerCount === 0) {
        return cells;
      }

      if (cells.length >= headerCount) {
        return cells.slice(0, headerCount);
      }

      return [...cells, ...Array.from({ length: headerCount - cells.length }, () => '')];
    });
};

export const captureCurrentPageData = (): CapturedPageData => {
  const tables = Array.from(document.querySelectorAll('table'))
    .filter((table): table is HTMLTableElement => table instanceof HTMLTableElement)
    .filter(table => isVisible(table))
    .filter(table => !table.closest('.ant-modal-wrap[aria-hidden="true"]'));

  const capturedTables = tables
    .map((table, index) => {
      const headers = extractHeaders(table);
      const rows = extractRows(table, headers.length);

      if (headers.length === 0 && rows.length === 0) {
        return null;
      }

      const rowObjects = rows.map((row) => {
        const effectiveHeaders = headers.length > 0
          ? headers
          : Array.from({ length: row.length }, (_, columnIndex) => `列${columnIndex + 1}`);

        return effectiveHeaders.reduce<CapturedPageRow>((acc, header, columnIndex) => {
          acc[header] = normalizeCellValue(row[columnIndex] || '');
          return acc;
        }, {});
      });

      return createCapturedPageTable(getTableName(table, index), rowObjects, {
        headers: headers.length > 0 ? headers : undefined,
        source: 'dom',
      });
    })
    .filter((table): table is CapturedPageTable => Boolean(table));

  return {
    pageTitle: document.title || '当前页面',
    pagePath: `${window.location.pathname}${window.location.search}`,
    capturedAt: new Date().toISOString(),
    tables: capturedTables,
    totalRows: capturedTables.reduce((sum, table) => sum + table.rowCount, 0),
    source: 'dom',
  };
};

export const buildPageDataWorkbookFile = (capturedPageData: CapturedPageData) => {
  const workbook = XLSX.utils.book_new();
  const usedNames = new Set<string>();

  const summaryRows: Array<[string, string | number]> = [
    ['页面标题', capturedPageData.pageTitle],
    ['页面路径', capturedPageData.pagePath],
    ['抓取时间', capturedPageData.capturedAt],
    ['数据来源', capturedPageData.source === 'api' ? '真实接口' : '页面表格'],
    ['表格数量', capturedPageData.tables.length],
    ['总行数', capturedPageData.totalRows],
  ];

  (capturedPageData.notes || []).forEach((note, index) => {
    summaryRows.push([`备注${index + 1}`, note]);
  });

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryRows);
  XLSX.utils.book_append_sheet(workbook, summarySheet, sanitizeSheetName('页面概览', 0, usedNames));

  if (capturedPageData.tables.length > 0) {
    const catalogRows = capturedPageData.tables.map((table, index) => ({
      序号: index + 1,
      数据集: table.name,
      来源: table.source === 'api' ? '真实接口' : '页面表格',
      行数: table.rowCount,
    }));
    const catalogSheet = XLSX.utils.json_to_sheet(catalogRows);
    XLSX.utils.book_append_sheet(workbook, catalogSheet, sanitizeSheetName('数据集目录', 1, usedNames));
  }

  if (capturedPageData.tables.length === 0) {
    const emptySheet = XLSX.utils.aoa_to_sheet([['当前页面未识别到可分析数据']]);
    XLSX.utils.book_append_sheet(workbook, emptySheet, sanitizeSheetName('空数据', 2, usedNames));
  }

  capturedPageData.tables.forEach((table, index) => {
    const normalizedRows = table.rows.map((row) => table.headers.reduce<CapturedPageRow>((acc, key) => {
      acc[key] = normalizeCellValue(row[key]);
      return acc;
    }, {}));

    const worksheet = normalizedRows.length > 0
      ? XLSX.utils.json_to_sheet(normalizedRows, { header: table.headers })
      : XLSX.utils.aoa_to_sheet([table.headers.length > 0 ? table.headers : ['暂无数据']]);

    XLSX.utils.book_append_sheet(workbook, worksheet, sanitizeSheetName(table.name, index + 3, usedNames));
  });

  const workbookBuffer = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'array',
  });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `page-analysis-${timestamp}.xlsx`;

  return new File(
    [workbookBuffer],
    fileName,
    { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  );
};

export const buildAnalysisUploadWorkbookFile = (capturedPageData: CapturedPageData) => {
  const workbook = XLSX.utils.book_new();
  const usedNames = new Set<string>();

  if (capturedPageData.tables.length === 0) {
    const emptySheet = XLSX.utils.aoa_to_sheet([['当前页面未识别到可分析数据']]);
    XLSX.utils.book_append_sheet(workbook, emptySheet, sanitizeSheetName('空数据', 0, usedNames));
  }

  capturedPageData.tables.forEach((table, index) => {
    const normalizedRows = table.rows.map((row) => table.headers.reduce<CapturedPageRow>((acc, key) => {
      acc[key] = normalizeCellValue(row[key]);
      return acc;
    }, {}));

    const worksheet = normalizedRows.length > 0
      ? XLSX.utils.json_to_sheet(normalizedRows, { header: table.headers })
      : XLSX.utils.aoa_to_sheet([table.headers.length > 0 ? table.headers : ['暂无数据']]);

    XLSX.utils.book_append_sheet(workbook, worksheet, sanitizeSheetName(table.name, index, usedNames));
  });

  const workbookBuffer = XLSX.write(workbook, {
    bookType: 'xlsx',
    type: 'array',
  });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const fileName = `page-analysis-data-${timestamp}.xlsx`;

  return new File(
    [workbookBuffer],
    fileName,
    { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  );
};