
//////////////



import React, { useEffect, useState } from "react";
import Navbar from "../../Components/ui/Navbar/Navbar";
import Footer from "../../Components/ui/Footer/Footer";
import SubscriptionButton from "../../Pages/QuickAccess/SubscriptionButton";
import axios from "axios";
import img1 from "../../assets/1.png";
import img2 from "../../assets/2.png";
import img3 from "../../assets/3.png";

// ------------------ COMPONENT TYPES ------------------
interface SelectedPlan {
  id: number;
  planType: string;
  priceLabel: string;
}

interface PricingCardProps {
  name: string;
  price: string;
  subtext?: string;
  badge?: string;
  id: number;
  features: string[];
  button: string;
  highlight?: boolean;
  setShowModal: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedPlan: React.Dispatch<React.SetStateAction<SelectedPlan | null>>;
  planType: string;
}

interface Testimonial {
  name: string;
  photo?: string;
  before?: string;
  after: string;
  course: string;
  note: string;
}

// ------------------ PAGE COMPONENT ------------------
const QuickAccess: React.FC = () => {
  const [selectedPlan, setSelectedPlan] = useState<SelectedPlan | null>(null);
  const [email, setEmail] = useState(() => localStorage.getItem("payment_email") || "");
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Persistent Countdown Timer (prevents reset on refresh, increasing credibility)
  const [timeLeft, setTimeLeft] = useState<number>(() => {
    const savedEnd = localStorage.getItem("lynspeed_promo_end");
    const now = Math.floor(Date.now() / 1000);
    if (savedEnd && Number(savedEnd) > now) {
      return Number(savedEnd) - now;
    }
    const newEnd = now + 4500; // 1 hour 15 mins window
    localStorage.setItem("lynspeed_promo_end", String(newEnd));
    return 4500;
  });

  const [slotsLeft] = useState<number>(19);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => (t > 0 ? t - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatCountdown = (t: number) => {
    const hrs = Math.floor(t / 3600);
    const mins = Math.floor((t % 3600) / 60);
    const secs = Math.floor(t % 60);
    return `${String(hrs).padStart(2, "0")}h : ${String(mins).padStart(
      2,
      "0"
    )}m : ${String(secs).padStart(2, "0")}s`;
  };

  const scrollToPricing = () => {
    const section = document.getElementById("pricing");
    section?.scrollIntoView({ behavior: "smooth" });
  };

  const testimonials: Testimonial[] = [
    {
      name: "Chinonso Johnson.",
      photo: img1,
      before: "189",
      after: "312",
      course: "UNILAG • Computer Science",
      note: "From panic to confidence — the timed CBT drills made the real exam feel like a normal Tuesday.",
    },
    {
      name: "Amaka Nwankwo.",
      photo: img2,
      before: "205",
      after: "327",
      course: "ABU • Medicine & Surgery",
      note: "Seeing my weak topics automatically flagged saved me months of blind reading.",
    },
    {
      name: "Tunde Olarenwaju.",
      photo: img3,
      before: "220",
      after: "338",
      course: "OAU • Law",
      note: "I practiced 30 minutes every night on my phone and the results spoke for themselves.",
    },
  ];

  const handleSubscribe = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg("Please enter a valid email address to receive your login details.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_BASE_URL}api/v1/public/initialize/`,
        {
          email: trimmedEmail,
          plan_id: selectedPlan?.id,
          plan_type: selectedPlan?.planType,
          callback_url: "https://www.lynspeed.com.ng/sale",
          is_enterprise: false,
        },
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      if (response.data) {
        localStorage.setItem("payment_email", trimmedEmail);
        if (response.data.payment_url) {
          window.location.href = response.data.payment_url;
          return;
        }
      }

      setShowModal(false);
    } catch (error: unknown) {
      console.error(error);
      const responseData: unknown = axios.isAxiosError(error)
        ? error.response?.data
        : undefined;
      const emailErrors =
        responseData && typeof responseData === "object" && "email" in responseData
          ? (responseData as { email?: unknown }).email
          : undefined;
      const msg =
        (Array.isArray(emailErrors) && typeof emailErrors[0] === "string"
          ? emailErrors[0]
          : undefined) || "Unable to initialize payment. Please check your connection and try again.";

      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pb-16 md:pb-0">
      <Navbar />

      {/* HIGH-CONVERTING CHECKOUT MODAL */}
      {showModal && selectedPlan && (
        <div
          className="fixed inset-0 backdrop-blur-sm bg-black/50 flex items-center justify-center px-4 z-50 animate-fadeIn"
          onClick={() => !loading && setShowModal(false)}
        >
          <form
            onSubmit={handleSubscribe}
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md !p-6 rounded-2xl shadow-2xl border border-gray-100"
          >
            <div className="flex justify-between items-start !mb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#0659a6] bg-blue-50 !px-2.5 !py-1 rounded-full">
                  Instant Access
                </span>
                <h2 className="text-xl font-extrabold text-gray-900 !mt-2">
                  {selectedPlan.planType} Plan
                </h2>
                <p className="text-sm text-gray-500">
                  Total due today:{" "}
                  <span className="font-bold text-gray-900">{selectedPlan.priceLabel}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                disabled={loading}
                className="text-gray-400 hover:text-gray-600 text-xl font-bold leading-none"
                aria-label="Close modal"
              >
                ×
              </button>
            </div>

            <label className="text-sm font-semibold text-gray-700 !mb-1.5 block">
              Where should we send your CBT access?
            </label>
            <input
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              className="w-full border border-gray-300 focus:border-[#0659a6] focus:ring-2 focus:ring-blue-100 outline-none rounded-xl !p-3 !mb-2 text-gray-900 transition"
              placeholder="Enter your email (e.g. chidi@gmail.com)"
            />

            {errorMsg && (
              <p className="text-xs text-red-600 font-medium !mb-3 bg-red-50 !p-2 rounded-lg">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full !mt-2 bg-[#0659a6] text-white !py-3.5 rounded-xl font-bold text-base hover:bg-blue-900 transition shadow-md disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? "Redirecting to Secure Checkout..." : "Proceed to Payment →"}
            </button>

            <div className="!mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
              <span>🔒 Secured by Paystack & Flutterwave</span>
              <span>•</span>
              <span>Cancel anytime</span>
            </div>
          </form>
        </div>
      )}

      {/* HERO SECTION */}
      <section className="bg-gradient-to-b from-[#0659a6] to-[#04417a] text-white !py-16 md:!py-20 !px-6">
        <div className="max-w-5xl !mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full !px-4 !py-1.5 text-xs md:text-sm font-semibold text-amber-300">
            <span>🔥 2027 JAMB EARLY PREPARATION WINDOW IS OPEN</span>
          </div>

          <h1 className="!mt-5 text-3xl sm:text-5xl md:text-6xl font-extrabold leading-tight tracking-tight">
            Score <span className="text-amber-300 underline decoration-amber-300/40">300+</span> in JAMB 2027
            <span className="block text-white/95 text-2xl sm:text-4xl !mt-2 font-bold">
              Without Cramming or Exam Panic
            </span>
          </h1>

          <p className="!mt-5 max-w-2xl !mx-auto text-base md:text-lg text-blue-100 leading-relaxed">
            Join 20,000+ top-scoring Nigerian students practicing with real JAMB CBT simulations, 15+ years of past questions, and AI weak-topic fixes.
          </p>

          <div className="!mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={scrollToPricing}
              className="w-full sm:w-auto bg-amber-300 text-[#043463] hover:bg-amber-200 !px-8 !py-4 rounded-xl font-extrabold text-lg shadow-xl transition transform hover:-translate-y-0.5"
            >
              Get Instant CBT Access →
            </button>
          </div>

          <p className="!mt-3 text-xs md:text-sm text-blue-200">
            ⚡ Starts at ₦650/week • Instant activation • Works on any phone
          </p>

          {/* HERO STATS */}
          <div className="!mt-12 grid grid-cols-3 gap-4 md:gap-8 max-w-3xl !mx-auto bg-white/10 rounded-2xl !p-5 border border-white/15">
            <div>
              <p className="text-2xl md:text-3xl font-extrabold text-amber-300">98%</p>
              <p className="text-xs md:text-sm text-blue-100">Admission Success</p>
            </div>
            <div className="border-x border-white/15">
              <p className="text-2xl md:text-3xl font-extrabold text-white">20,000+</p>
              <p className="text-xs md:text-sm text-blue-100">Active Candidates</p>
            </div>
            <div>
              <p className="text-2xl md:text-3xl font-extrabold text-amber-300">+85 pts</p>
              <p className="text-xs md:text-sm text-blue-100">Avg. Score Jump</p>
            </div>
          </div>
        </div>
      </section>

      {/* URGENCY / SCARCITY BANNER */}
      <section className="!py-6 !px-6 bg-amber-50 border-b border-amber-200">
        <div className="max-w-4xl !mx-auto flex flex-col md:flex-row items-center justify-between gap-4 bg-white rounded-2xl !p-5 shadow-sm border border-amber-200">
          <div className="text-center md:text-left">
            <span className="text-xs font-extrabold uppercase tracking-wider text-red-600 bg-red-50 !px-2.5 !py-1 rounded-md">
              Limited Early-Bird Batch
            </span>
            <h2 className="text-lg md:text-xl font-bold text-gray-900 !mt-1">
              Lock in current 2027 prep rates before prices increase
            </h2>
          </div>

          <div className="flex items-center gap-5">
            <div className="text-center">
              <p className="text-xs text-gray-500 uppercase font-semibold">Slots Left</p>
              <p className="text-2xl font-extrabold text-red-600">{slotsLeft}</p>
            </div>
            <div className="h-10 border-l border-gray-200"></div>
            <div className="text-center">
              <p className="text-xs text-gray-500 uppercase font-semibold">Expires In</p>
              <p className="text-lg md:text-xl font-mono font-extrabold text-[#0659a6]">
                {formatCountdown(timeLeft)}
              </p>
            </div>
          </div>

          <button
            onClick={scrollToPricing}
            className="w-full md:w-auto bg-[#0659a6] hover:bg-blue-900 text-white !px-6 !py-3 rounded-xl font-bold text-sm transition shadow"
          >
            Claim Slot
          </button>
        </div>
      </section>

      {/* VALUE PROPOSITION */}
      <section className="!py-14 !px-6 bg-white">
        <div className="max-w-5xl !mx-auto">
          <div className="text-center max-w-2xl !mx-auto">
            <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900">
              Students Who Prepare with Lynspeed Don’t Beg for Admission
            </h2>
            <p className="text-gray-600 !mt-2">
              Everything you need to master speed, accuracy, and JAMB’s exact question patterns.
            </p>
          </div>

          <div className="!mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="!p-5 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="text-3xl !mb-3">💻</div>
              <h3 className="font-bold text-gray-900">Real CBT Interface</h3>
              <p className="text-sm text-gray-600 !mt-1">
                Exact timer, calculator, and keyboard shortcuts used in JAMB centers.
              </p>
            </div>

            <div className="!p-5 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="text-3xl !mb-3">🎯</div>
              <h3 className="font-bold text-gray-900">Repeated Patterns</h3>
              <p className="text-sm text-gray-600 !mt-1">
                Focus on high-yield topics that appear every single year with clear solutions.
              </p>
            </div>

            <div className="!p-5 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="text-3xl !mb-3">📈</div>
              <h3 className="font-bold text-gray-900">Weakness Detector</h3>
              <p className="text-sm text-gray-600 !mt-1">
                Instant score analytics show exactly which subjects are pulling your score down.
              </p>
            </div>

            <div className="!p-5 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="text-3xl !mb-3">📱</div>
              <h3 className="font-bold text-gray-900">24/7 Mobile Drills</h3>
              <p className="text-sm text-gray-600 !mt-1">
                Take 15-minute micro-tests anywhere on your phone without heavy data usage.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SOCIAL PROOF / TESTIMONIALS */}
      <section className="!py-14 !px-6 bg-gray-50">
        <div className="max-w-5xl !mx-auto">
          <h2 className="text-2xl md:text-3xl font-extrabold text-center text-gray-900">
            Real Students. Real Score Jumps.
          </h2>
          <p className="text-center text-gray-600 !mt-2">
            See how candidates went from failing mock exams to securing their dream courses
          </p>

          <div className="!mt-10 grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div
                key={i}
                className="bg-white !p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between !mb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={t.photo}
                        alt={t.name}
                        className="w-12 h-12 rounded-full object-cover border border-gray-200"
                      />
                      <div>
                        <p className="font-bold text-gray-900">{t.name}</p>
                        <p className="text-xs text-gray-500">{t.course}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 rounded-xl !px-3 !py-2 !mb-3 flex items-center justify-between text-sm">
                    <span className="text-gray-600">
                      Before: <strong className="line-through text-red-500">{t.before}</strong>
                    </span>
                    <span className="font-extrabold text-[#0659a6]">
                      JAMB Score: {t.after} 🔥
                    </span>
                  </div>

                  <p className="text-gray-700 text-sm leading-relaxed">“{t.note}”</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="!py-14 !px-6 bg-white">
        <div className="max-w-5xl !mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-extrabold text-gray-900">
            Start Practicing in Under 60 Seconds
          </h2>

          <div className="!mt-10 grid md:grid-cols-3 gap-6">
            <div className="bg-gray-50 rounded-2xl !p-6 border border-gray-100">
              <div className="w-10 h-10 rounded-full bg-[#0659a6] text-white font-bold flex items-center justify-center !mx-auto">
                1
              </div>
              <h3 className="font-bold text-lg !mt-4">Pick a Plan Below</h3>
              <p className="text-sm text-gray-600 !mt-2">
                Select Weekly, Monthly, or Quarterly access and enter your email.
              </p>
            </div>
            <div className="bg-gray-50 rounded-2xl !p-6 border border-gray-100">
              <div className="w-10 h-10 rounded-full bg-[#0659a6] text-white font-bold flex items-center justify-center !mx-auto">
                2
              </div>
              <h3 className="font-bold text-lg !mt-4">Instant Activation</h3>
              <p className="text-sm text-gray-600 !mt-2">
                Complete payment via card, transfer, or USSD and enter your CBT dashboard immediately.
              </p>
            </div>
            <div className="bg-gray-50 rounded-2xl !p-6 border border-gray-100">
              <div className="w-10 h-10 rounded-full bg-[#0659a6] text-white font-bold flex items-center justify-center !mx-auto">
                3
              </div>
              <h3 className="font-bold text-lg !mt-4">Hit 300+ Consistently</h3>
              <p className="text-sm text-gray-600 !mt-2">
                Follow your daily drills and watch your mock scores climb week after week.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="!py-16 !px-6 bg-gray-50 border-t border-gray-200">
        <div className="max-w-5xl !mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900">
            Choose Your 300+ Study Plan
          </h2>
          <p className="text-gray-600 !mt-2">
            Less than the cost of one takeaway meal — invest in your admission today.
          </p>

          <div className="!mt-12 grid md:grid-cols-3 gap-8 items-center">
            <PricingCard
              name="Weekly Boost"
              price="₦650"
              subtext="per week • quick sprint"
              features={[
                "Full JAMB CBT Practice",
                "15+ Years Past Questions",
                "Instant Score Corrections",
                "24/7 Mobile & Desktop Access",
              ]}
              button="Start 7-Day Sprint"
              id={1}
              setShowModal={setShowModal}
              setSelectedPlan={setSelectedPlan}
              planType="Weekly"
            />

            <PricingCard
              highlight
              badge="⭐ MOST POPULAR • SAVE 21%"
              name="Monthly Pro"
              price="₦2,050"
              subtext="per month (₦68/day)"
              features={[
                "Everything in Weekly Boost",
                "Topic-by-Topic Weakness Analysis",
                "Detailed Step-by-Step Explanations",
                "Speed & Accuracy Benchmarking",
              ]}
              button="Start Monthly Pro →"
              id={2}
              setShowModal={setShowModal}
              setSelectedPlan={setSelectedPlan}
              planType="Monthly"
            />

            <PricingCard
              badge="BEST FOR SERIOUS PREP"
              name="Quarter Master"
              price="₦6,100"
              subtext="for 3 full months"
              features={[
                "Everything in Monthly Pro",
                "AI Personalized Study Roadmap",
                "Unlimited Full-Length Mock Exams",
                "Priority Study Support",
              ]}
              button="Get 3 Months Access"
              id={3}
              setShowModal={setShowModal}
              setSelectedPlan={setSelectedPlan}
              planType="Quarterly"
            />
          </div>

          <div className="!mt-10 bg-white border border-gray-200 rounded-2xl !p-5 max-w-2xl !mx-auto">
            <p className="font-bold text-gray-900">🛡️ Zero-Stress Study Promise</p>
            <p className="text-sm text-gray-600 !mt-1">
              No hidden charges or lock-in contracts. Cancel or switch plans anytime in one click.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="!py-14 !px-6 bg-white">
        <div className="max-w-3xl !mx-auto">
          <h2 className="text-2xl md:text-3xl font-extrabold text-center text-gray-900">
            Frequently Asked Questions
          </h2>

          <div className="!mt-8 space-y-3">
            <FaqItem
              q="How fast do I get access after paying?"
              a="Immediately. Once Paystack or Flutterwave confirms your payment, you are redirected straight to your dashboard and receive a confirmation email."
            />
            <FaqItem
              q="Does it cover all 4 JAMB subjects?"
              a="Yes! All plans include Use of English plus your 3 chosen UTME subjects (Sciences, Arts, and Commercial)."
            />
            <FaqItem
              q="Do I need a laptop to practice?"
              a="No. Lynspeed is built mobile-first so you can practice comfortably on any Android phone, iPhone, tablet, or laptop."
            />
            <FaqItem
              q="What payment methods are supported?"
              a="You can pay via Debit Card, Bank Transfer, or USSD through Paystack and Flutterwave."
            />
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="!py-16 !px-6 text-center bg-[#0659a6] text-white">
        <div className="max-w-2xl !mx-auto">
          <h2 className="text-3xl md:text-4xl font-extrabold">
            Don’t Wait Until 2 Weeks Before JAMB
          </h2>
          <p className="!mt-4 text-blue-100 text-base md:text-lg">
            92% of students who start late score below 200. Give yourself the unfair advantage today.
          </p>
          <button
            onClick={scrollToPricing}
            className="!mt-8 bg-amber-300 text-[#043463] hover:bg-amber-200 !px-8 !py-4 rounded-xl text-lg font-extrabold shadow-xl transition"
          >
            Start Your 300+ Journey Now →
          </button>
        </div>
      </section>

      {/* STICKY MOBILE CTA BAR */}
      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 !p-3 flex items-center justify-between md:hidden z-40 shadow-lg">
        <div>
          <p className="text-xs text-gray-500">2027 JAMB CBT Prep</p>
          <p className="text-sm font-extrabold text-gray-900">From ₦650/week</p>
        </div>
        <button
          onClick={scrollToPricing}
          className="bg-[#0659a6] text-white !px-5 !py-2.5 rounded-xl font-bold text-sm shadow"
        >
          Start Now →
        </button>
      </div>

      <Footer />
    </div>
  );
};

export default QuickAccess;

// ------------------ REUSABLE COMPONENTS ------------------

const PricingCard: React.FC<PricingCardProps> = ({
  name,
  price,
  subtext,
  badge,
  id,
  features,
  button,
  highlight,
  setSelectedPlan,
  setShowModal,
  planType,
}) => (
  <div
    className={`relative !p-7 rounded-2xl transition flex flex-col justify-between text-left ${highlight
      ? "border-2 border-[#0659a6] bg-white shadow-2xl md:scale-105 z-10"
      : "border border-gray-200 bg-white shadow-md"
      }`}
  >
    {badge && (
      <span
        className={`inline-block self-start text-xs font-extrabold !px-3 !py-1 rounded-full !mb-3 ${highlight
          ? "bg-amber-300 text-[#043463]"
          : "bg-blue-50 text-[#0659a6]"
          }`}
      >
        {badge}
      </span>
    )}

    <div>
      <h3 className="text-xl font-extrabold text-gray-900">{name}</h3>
      <div className="!mt-2 flex items-baseline gap-1">
        <span className="text-4xl font-extrabold text-[#0659a6]">{price}</span>
      </div>
      {subtext && <p className="text-xs text-gray-500 !mt-1">{subtext}</p>}

      <ul className="!mt-6 space-y-3 text-gray-700 text-sm">
        {features.map((f, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="text-green-600 font-bold">✔</span>
            <span>{f}</span>
          </li>
        ))}
      </ul>
    </div>

    <div className="!mt-7">
      <SubscriptionButton
        label={button}
        plan={planType}
        price={Number(price.replace(/\D/g, ""))}
        highlight={highlight}
        id={id}
        onSelectPlan={(planName, planId) => {
          setSelectedPlan({
            id: planId,
            planType: planName,
            priceLabel: `${price} (${subtext || planName})`,
          });
          setShowModal(true);
        }}
      />
    </div>
  </div>
);

const FaqItem: React.FC<{ q: string; a: string }> = ({ q, a }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-gray-200 rounded-xl !p-4 bg-gray-50">
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        className="flex justify-between items-center w-full text-left hover:!bg-transparent"
        aria-expanded={open}
      >
        <span className="font-bold text-gray-900">{q}</span>
        <span className="text-xl font-bold text-[#0659a6] !ml-4">
          {open ? "−" : "+"}
        </span>
      </button>
      {open && <p className="!mt-3 text-sm text-gray-600 leading-relaxed">{a}</p>}
    </div>
  );
};