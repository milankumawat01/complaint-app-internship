
import * as XLSX from "xlsx";

export function downloadExcel(
  data: Record<string, unknown>[],
  fileName = "download",
  sheetName = "Sheet1",
): void {
  const worksheet = XLSX.utils.json_to_sheet(data);

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  const finalFileName = fileName.endsWith(".xlsx")
    ? fileName
    : `${fileName}.xlsx`;

  XLSX.writeFile(workbook, finalFileName);
}
