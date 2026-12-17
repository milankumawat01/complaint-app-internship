
import {
  ArrowRight,
  ClipboardList,
  FileText,
  CheckCircle2,
  ShieldCheck,
  Clock3,
  MessageSquare,
  Search,
  Users,
  Bell,
  Star,
} from "lucide-react";
import { Link } from "react-router-dom";
import PublicLayout from "@/components/layouts/PublicLayout";

const steps = [
  {
    number: "01",
    icon: FileText,
    title: "Submit Your Complaint",
    description:
      "Fill out a simple form and tell us what issue you are facing. Add the details so we can understand it better.",
  },
  {
    number: "02",
    icon: ClipboardList,
    title: "We Review & Assign",
    description:
      "Our administration reviews your complaint and assigns it to the appropriate staff member.",
  },
  {
    number: "03",
    icon: CheckCircle2,
    title: "Track & Get Resolved",
    description:
      "Track progress anytime and stay informed until your complaint is resolved.",
  },
];

const features = [
  {
    icon: Search,
    title: "Easy Complaint Tracking",
    description:
      "Check your complaint status and follow every update from one convenient place.",
  },
  {
    icon: Clock3,
    title: "Faster Resolution",
    description:
      "Complaints are organized and assigned to the right team for timely action.",
  },
  {
    icon: Bell,
    title: "Stay Updated",
    description:
      "Get a clear view of complaint progress and important status updates.",
  },
  {
    icon: ShieldCheck,
    title: "Transparent Process",
    description:
      "Follow the complaint journey with clear statuses and resolution details.",
  },
  {
    icon: Users,
    title: "Dedicated Support",
    description:
      "Residents, staff and administrators can access their respective workspaces.",
  },
  {
    icon: Star,
    title: "Share Your Feedback",
    description:
      "Rate your experience after a complaint has been successfully resolved.",
  },
];

function LandingPage() {
  return (
    <PublicLayout>
      <div className="w-full overflow-hidden bg-white text-slate-900">
        {/* Hero Section */}
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-900">
          <div className="absolute -left-32 top-10 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl" />
          <div className="absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-indigo-400/20 blur-3xl" />

          <div className="relative mx-auto grid min-h-[570px] w-full max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-2 lg:px-10">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-300/20 bg-white/10 px-4 py-2 text-sm font-medium text-blue-100">
                <ShieldCheck size={16} />
                A smarter way to manage complaints
              </div>

              <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
                Your Voice Matters.
                <span className="mt-2 block text-blue-300">
                  We Are Here to Help.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-8 text-blue-100/80 sm:text-lg">
                Submit complaints, track their progress and stay connected
                throughout the resolution process. We make community support
                simple, transparent and accessible.
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <Link
                  to="/submit-complaint"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-500 px-6 py-3.5 font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-400"
                >
                  Submit a Complaint
                  <ArrowRight size={18} />
                </Link>

                <Link
                  to="/track-complaint"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 font-semibold text-white transition hover:bg-white/20"
                >
                  Track Complaint
                  <Search size={18} />
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-blue-100/80">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-emerald-300" />
                  Simple process
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-emerald-300" />
                  Transparent updates
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={17} className="text-emerald-300" />
                  Easy tracking
                </span>
              </div>
            </div>

            {/* Hero Illustration */}
            <div className="mx-auto w-full max-w-lg">
              <div className="rounded-3xl border border-white/15 bg-white/10 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-7">
                <div className="flex items-center justify-between border-b border-white/15 pb-5">
                  <div>
                    <p className="text-sm text-blue-200">Complaint Dashboard</p>
                    <h2 className="mt-1 text-xl font-bold text-white">
                      Track your requests
                    </h2>
                  </div>
                  <div className="rounded-xl bg-blue-400/20 p-3 text-blue-200">
                    <ClipboardList size={25} />
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-amber-400/20 p-3 text-amber-200">
                          <FileText size={21} />
                        </div>
                        <div>
                          <p className="font-semibold text-white">
                            Complaint Submitted
                          </p>
                          <p className="mt-1 text-xs text-blue-100/70">
                            Your request is registered
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-semibold text-amber-200">
                        Pending
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-400/20 p-3 text-blue-200">
                          <Users size={21} />
                        </div>
                        <div>
                          <p className="font-semibold text-white">
                            Assigned to Staff
                          </p>
                          <p className="mt-1 text-xs text-blue-100/70">
                            The team is handling your request
                          </p>
                        </div>
                      </div>
                      <span className="rounded-full bg-blue-400/20 px-3 py-1 text-xs font-semibold text-blue-200">
                        Assigned
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-emerald-300/20 bg-emerald-400/10 p-4">
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-emerald-400/20 p-3 text-emerald-200">
                        <CheckCircle2 size={21} />
                      </div>
                      <div>
                        <p className="font-semibold text-white">
                          Resolution Updates
                        </p>
                        <p className="mt-1 text-xs text-emerald-100/80">
                          Stay informed at every step
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3 rounded-xl bg-white/10 p-4">
                  <MessageSquare className="shrink-0 text-blue-200" size={20} />
                  <p className="text-sm leading-6 text-blue-100">
                    Your complaint journey, all in one place.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="bg-slate-50 px-6 py-20 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
                Simple Process
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                How It Works
              </h2>
              <p className="mt-4 leading-7 text-slate-600">
                Getting help should not be complicated. Follow three simple
                steps to get your complaint resolved.
              </p>
            </div>

            <div className="mt-14 grid gap-7 md:grid-cols-3">
              {steps.map((step) => {
                const Icon = step.icon;

                return (
                  <div
                    key={step.number}
                    className="relative rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <div className="flex items-center justify-between">
                      <div className="rounded-2xl bg-blue-50 p-4 text-blue-600">
                        <Icon size={28} />
                      </div>
                      <span className="text-4xl font-black text-slate-100">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="mt-7 text-xl font-bold text-slate-900">
                      {step.title}
                    </h3>
                    <p className="mt-3 leading-7 text-slate-600">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="bg-white px-6 py-20 lg:px-10">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-600">
                Why Choose Us
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Everything You Need in One Place
              </h2>
              <p className="mt-4 leading-7 text-slate-600">
                A convenient platform designed to make complaint management
                easier for residents and teams.
              </p>
            </div>

            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.title}
                    className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200 hover:shadow-lg"
                  >
                    <div className="inline-flex rounded-xl bg-blue-50 p-3 text-blue-600">
                      <Icon size={25} />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-slate-900">
                      {feature.title}
                    </h3>
                    <p className="mt-2 leading-7 text-slate-600">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-6 pb-20 lg:px-10">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 to-indigo-700 px-7 py-14 text-center shadow-xl sm:px-12">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Have an Issue? We Are Ready to Help.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl leading-7 text-blue-100">
              Raise your concern today and take the first step towards a
              better, more responsive community.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                to="/submit-complaint"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-blue-700 transition hover:bg-blue-50"
              >
                Submit a Complaint
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/track-complaint"
                className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10"
              >
                Track Complaint
              </Link>
            </div>
          </div>
        </section>
      </div>
    </PublicLayout>
  );
}

export default LandingPage;
