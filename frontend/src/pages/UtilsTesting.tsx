
import { formatDateIST } from "@/utils/dateUtils";
import { downloadExcel } from "@/utils/excelUtils";
import { getApiErrorMessage } from "@/utils/apiError";

function UtilsTesting() {
  const sampleData = [
    { id: 1, name: "Ravi", role: "Admin" },
    { id: 2, name: "Priya", role: "Super Admin" },
    { id: 3, name: "Amit", role: "Resident" },
  ];

  const handleExcelDownload = () => {
    downloadExcel(sampleData, "admins-list", "Admins");
  };

  const handleErrorTest = () => {
    const error = {
      response: {
        status: 404,
        data: {
          message: "Admin not found",
        },
      },
      isAxiosError: true,
    };

    console.log(
      "API Error Message:",
      getApiErrorMessage(error),
    );
  };

  return (
    <main className="min-h-screen w-full bg-gray-100 px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <h1 className="text-2xl font-bold text-gray-800 sm:text-3xl">
          Shared Utils Testing
        </h1>

        <section className="w-full space-y-2 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-gray-800">
            1. IST Date Formatting
          </h2>
          <p className="break-words text-gray-600">
            {formatDateIST("2026-11-30T04:30:00.000Z")}
          </p>
        </section>

        <section className="w-full space-y-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-gray-800">
            2. Excel Download
          </h2>
          <button
            type="button"
            onClick={handleExcelDownload}
            className="w-full rounded-md bg-blue-600 px-4 py-2.5 font-medium text-white transition hover:bg-blue-700 sm:w-auto"
          >
            Download Excel
          </button>
        </section>

        <section className="w-full space-y-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
          <h2 className="text-lg font-semibold text-gray-800">
            3. API Error Message
          </h2>
          <button
            type="button"
            onClick={handleErrorTest}
            className="w-full rounded-md bg-red-600 px-4 py-2.5 font-medium text-white transition hover:bg-red-700 sm:w-auto"
          >
            Test API Error
          </button>
          <p className="text-sm text-gray-500">
            Click and check the browser console.
          </p>
        </section>
      </div>
    </main>
  );
}

export default UtilsTesting;
