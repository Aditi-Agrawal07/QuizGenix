export default function BackgroundShapes() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Soft pastel sky & sun glows */}
      <div className="absolute -left-24 -top-24 size-80 rounded-full bg-[#dbeafe]/60 blur-3xl" />
      <div className="absolute -right-20 top-12 size-72 rounded-full bg-[#fef3c7]/70 blur-3xl" />
      <div className="absolute -bottom-24 left-1/3 size-80 rounded-full bg-[#dcfce7]/50 blur-3xl" />

      {/* Top-left soft cloud */}
      <svg
        viewBox="0 0 180 80"
        className="absolute left-6 top-20 w-36 text-[#e0edff] opacity-90 sm:w-44"
        fill="currentColor"
      >
        <path d="M40 68h104a22 22 0 0 0 4-43.6A32 32 0 0 0 88 18a28 28 0 0 0-49 16A20 20 0 0 0 40 68Z" />
      </svg>

      {/* Bottom-right soft cloud */}
      <svg
        viewBox="0 0 180 80"
        className="absolute bottom-10 right-8 w-40 text-[#e0edff] opacity-80 sm:w-52"
        fill="currentColor"
      >
        <path d="M40 68h104a22 22 0 0 0 4-43.6A32 32 0 0 0 88 18a28 28 0 0 0-49 16A20 20 0 0 0 40 68Z" />
      </svg>

      {/* Top-right gentle stars */}
      <svg
        viewBox="0 0 120 120"
        className="absolute right-10 top-24 w-24 text-[#fcd34d] opacity-75"
        fill="currentColor"
      >
        <path d="M60 12l7 18 19 2-14 13 4 19-16-10-16 10 4-19-14-13 19-2 7-18Z" />
        <circle cx="96" cy="78" r="5" className="text-[#93c5fd]" fill="currentColor" />
        <circle cx="24" cy="86" r="4" className="text-[#86efac]" fill="currentColor" />
      </svg>

      {/* Left-middle paper plane */}
      <svg
        viewBox="0 0 120 80"
        className="absolute left-10 top-1/2 hidden w-24 text-[#93c5fd] opacity-70 lg:block"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M16 44L98 18L70 64L52 46L16 44Z" fill="#eff6ff" />
        <path d="M98 18L52 46" />
        <path d="M12 58c8 4 16 2 22-3" strokeDasharray="4 6" />
      </svg>

      {/* Bottom-left sparkle & dot cluster */}
      <svg
        viewBox="0 0 100 100"
        className="absolute bottom-16 left-12 hidden w-20 text-[#86efac] opacity-80 sm:block"
        fill="currentColor"
      >
        <path d="M48 16l5 16 16 5-16 5-5 16-5-16-16-5 16-5 5-16Z" />
        <circle cx="78" cy="74" r="6" className="text-[#fde68a]" fill="currentColor" />
      </svg>
    </div>
  );
}
