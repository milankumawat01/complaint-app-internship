
import * as XLSX from "xlsx";

type PaginatedResponse<T> = {
  items: T[];
  total: number;
};

export async function fetchAllPages<T>(
  fetchPage: (page: number, pageSize: number) => Promise<PaginatedResponse<T>>,
  pageSize = 100,
): Promise<T[]> {
  const allItems: T[] = [];
  let page = 1;
  let total = 0;

  do {
    const response = await fetchPage(page, pageSize);
    allItems.push(...response.items);
    total = response.total;

    if (response.items.length === 0) break;
    page += 1;
  } while (allItems.length < total);

  return allItems;
}


export function exportToExcel(
  rows: object[],
  fileName: string,
  sheetName: string,
): void {
  if (rows.length === 0) {
    throw new Error("No records available to export.");
  }

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const firstRow = rows[0] as Record<string, unknown>;

  worksheet["!cols"] = Object.keys(firstRow).map((key) => ({
    wch: Math.min(
      Math.max(
        key.length + 4,
        ...rows.slice(0, 30).map((row) => {
          const value = (row as Record<string, unknown>)[key];
          return String(value ?? "").length + 2;
        }),
      ),
      40,
    ),
  }));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  XLSX.writeFile(workbook, fileName);
}
