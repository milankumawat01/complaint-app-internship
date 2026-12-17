
import { Link } from "react-router-dom";
import { ArrowLeft, LockKeyhole } from "lucide-react";

function Privacy() {
  const sections = [
    {
      title: "1. Information We Collect",
      content:
        "The portal may collect information provided by users, such as name, email address, contact details, complaint descriptions, and information required to manage user accounts.",
    },
    {
      title: "2. How We Use Information",
      content:
        "Information is used to manage user accounts, process complaints, communicate updates, provide support, and improve the portal's services.",
    },
    {
      title: "3. Complaint Information",
      content:
        "Details submitted through complaint forms may be accessed by authorized administrators and staff members who need the information to review and resolve complaints.",
    },
    {
      title: "4. Information Sharing",
      content:
        "User information should only be shared with authorized persons or service providers when necessary for portal operations, or when required by applicable law.",
    },
    {
      title: "5. Data Security",
      content:
        "Reasonable security measures should be used to protect information against unauthorized access, alteration, disclosure, or loss. No online system can guarantee absolute security.",
    },
    {
      title: "6. Data Retention",
      content:
        "Information may be retained for as long as necessary to manage complaints, maintain records, meet operational requirements, or comply with applicable legal obligations.",
    },
    {
      title: "7. User Rights",
      content:
        "Users may contact the portal administrator to request information about their personal data or ask for correction of inaccurate information, subject to applicable requirements.",
    },
    {
      title: "8. Policy Updates",
      content:
        "This Privacy Policy may be updated when data practices or portal features change. The latest version will be available on this page.",
    },
    {
      title: "9. Contact Us",
      content:
        "If you have questions about this Privacy Policy or your information, please contact the portal support team.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-4xl">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 font-medium text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-600">
            <LockKeyhole size={30} />
          </div>

          <p className="mt-6 text-sm font-bold uppercase tracking-widest text-green-600">
            Your Information Matters
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Privacy Policy
          </h1>

          <p className="mt-4 leading-7 text-slate-600">
            This page explains how information may be collected, used, and
            protected when you use the Complaint Management Portal.
          </p>

          <div className="my-8 border-t border-slate-200" />

          <div className="space-y-8">
            {sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-lg font-bold text-slate-900">
                  {section.title}
                </h2>
                <p className="mt-3 leading-7 text-slate-600">
                  {section.content}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-10 rounded-xl bg-green-50 p-5">
            <p className="text-sm leading-6 text-green-900">
              Have a privacy-related question? Visit our{" "}
              <Link to="/contact" className="font-bold underline">
                Contact Page
              </Link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Privacy;
