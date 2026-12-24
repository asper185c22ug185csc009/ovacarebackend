import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, CalendarHeart, ClipboardCheck, ShieldCheck, Stethoscope, TrendingUp, Utensils } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useAuth } from '../store/AuthContext';

export const LandingPage: React.FC = () => {
  const { isAuthenticated, hasRole } = useAuth();

  if (isAuthenticated) {
    return <Navigate to={hasRole('Doctor') ? '/doctor' : '/patient'} replace />;
  }

  const highlights = [
    {
      icon: <ClipboardCheck className="h-5 w-5 text-[#7D52D9]" />,
      title: 'PCOS Symptom Assessment',
      text: 'Complete the 10-question screening and view your Mild, Moderate, or Severe category stored safely in your record.',
    },
    {
      icon: <CalendarHeart className="h-5 w-5 text-pink-600" />,
      title: 'Menstrual & Ovulation Calendar',
      text: 'Mark period and ovulation days effortlessly and share cycle dates directly with your doctor.',
    },
    {
      icon: <TrendingUp className="h-5 w-5 text-emerald-600" />,
      title: 'Daily Movement Tracking',
      text: 'Log steps, calories, sleep hours, and exercise minutes with real weight progress charts.',
    },
    {
      icon: <Utensils className="h-5 w-5 text-amber-600" />,
      title: 'AI Meal Assistant',
      text: 'Get friendly food and nutrition guidance through a secure, backend-proxied assistant interface.',
    },
    {
      icon: <Stethoscope className="h-5 w-5 text-sky-600" />,
      title: 'Doctor Collaboration',
      text: 'Book appointments, upload medical reports, and let doctors track progress in one unified portal.',
    },
    {
      icon: <ShieldCheck className="h-5 w-5 text-teal-600" />,
      title: 'Same Account & Database',
      text: 'Sign in with your existing OvaCare iOS app credentials — everything stays synced in real time.',
    },
  ];

  return (
    <div className="min-h-screen bg-ova-splash flex flex-col">
      {/* Top Bar */}
      <header className="w-full max-w-6xl mx-auto flex items-center justify-between px-5 sm:px-8 py-5">
        <div className="flex items-center gap-3">
          <img
            src="/ovarylogo.png"
            alt="OvaCare Logo"
            className="h-11 w-11 rounded-2xl object-contain bg-white/80 p-1 shadow-sm border border-white"
          />
          <span className="text-xl font-extrabold tracking-tight text-[#4D2680]">OvaCare</span>
        </div>
        <div className="flex items-center gap-2.5">
          <Link to="/login">
            <Button variant="ghost" size="sm">Log In</Button>
          </Link>
          <Link to="/signup">
            <Button variant="primary" size="sm">Sign Up</Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col justify-center w-full max-w-6xl mx-auto px-5 sm:px-8 py-8 lg:py-12">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          <div className="space-y-6 animate-fade-up text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/75 border border-white px-4 py-1.5 text-xs font-semibold text-[#6B29CF] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#A154FC]" />
              PCOS Management &amp; Women&apos;s Care
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#3B1D6B] leading-[1.08]">
              Care for your cycle, body &amp; balance with{' '}
              <span className="text-[#8B31E8]">OvaCare</span>
            </h1>

            <p className="text-base sm:text-lg text-[#4D2680]/80 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              The complete web companion to the OvaCare iOS app. Track PCOS symptoms, daily progress,
              menstrual calendars, medical reports, and doctor appointments — powered by the exact same
              database.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
              <Link to="/login" className="w-full sm:w-auto">
                <Button
                  variant="splash"
                  size="lg"
                  fullWidth
                  rightIcon={<ArrowRight className="h-5 w-5" />}
                  className="px-8"
                >
                  Get Started
                </Button>
              </Link>
              <Link to="/signup" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" fullWidth className="bg-white/85">
                  Create Account
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center animate-fade-up">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-white/45 blur-3xl scale-110" />
              <div className="relative rounded-[2.5rem] bg-white/55 backdrop-blur-md border border-white/80 p-8 sm:p-10 shadow-[var(--shadow-ova-lg)] flex flex-col items-center">
                <img
                  src="/ovarylogo.png"
                  alt="OvaCare"
                  className="h-56 w-56 sm:h-64 sm:w-64 object-contain drop-shadow-md"
                />
                <h2 className="mt-4 text-3xl font-extrabold text-[#6B29CF] tracking-tight">OvaCare</h2>
                <p className="mt-1 text-sm font-medium text-[#4D2680]/75">
                  Synced with iOS • Shared MySQL Backend
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Features Grid */}
        <section className="mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="rounded-3xl bg-white/80 backdrop-blur-sm border border-white p-5 shadow-[var(--shadow-card)] hover:bg-white transition"
            >
              <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F3ECFF]">
                {item.icon}
              </div>
              <h3 className="text-sm font-bold text-[#2E1959]">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.text}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="py-5 text-center text-xs font-medium text-[#4D2680]/65">
        OvaCare Web Platform &bull; Seamless parity with the OvaCare Swift iOS App
      </footer>
    </div>
  );
};
