
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";

function Terms() {
  const sections = [
    {
      title: "1. Acceptance of Terms",
      content:
        "By accessing or using the Complaint Management Portal, you agree to follow these terms and conditions. If you do not agree with these terms, please do not use the portal.",
    },
    {
      title: "2. Use of the Portal",
      content:
        "The portal allows residents to submit complaints, track complaint status, and communicate concerns. Users must provide accurate and truthful information while using the services.",
    },
    {
      title: "3. User Responsibilities",
      content:
        "Users must not submit false, misleading, abusive, or unlawful content. Login credentials should be kept confidential. Users are responsible for activities performed through their accounts.",
    },
    {
      title: "4. Complaint Submission",
      content:
        "Submitting a complaint does not guarantee a particular outcome or resolution time. Complaints are reviewed by the concerned team and handled according to applicable procedures.",
    },
    {
      title: "5. Account Security",
      content:
        "Users should protect their account credentials and notify the portal administrator if they suspect unauthorized access to their account.",
    },
    {
      title: "6. Service Availability",
      content:
        "We aim to keep the portal available and functional. However, uninterrupted access cannot be guaranteed. Maintenance, technical issues, or other circumstances may temporarily affect availability.",
    },
    {
      title: "7. Changes to Terms",
      content:
        "These terms may be updated when portal features or policies change. Updated terms will be published on this page.",
    },
    {
      title: "8. Contact",
      content:
        "If you have questions about these terms, please contact us through the Contact page.",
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
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
            <ShieldCheck size={30} />
          </div>

          <p className="mt-6 text-sm font-bold uppercase tracking-widest text-blue-600">
            Legal Information
          </p>

          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Terms & Conditions
          </h1>

          <p className="mt-4 leading-7 text-slate-600">
            Please read these terms carefully before using the Complaint
            Management Portal.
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

          <div className="mt-10 rounded-xl bg-blue-50 p-5">
            <p className="text-sm leading-6 text-blue-900">
              For any questions or assistance, visit our{" "}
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

export default Terms;
