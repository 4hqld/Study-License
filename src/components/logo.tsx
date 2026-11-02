/** 사이트 로고: 합격(체크) 표시가 들어간 자격 인증 배지. src/app/icon.svg 와 같은 도안이다. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="8" fill="#4f46e5" />
      <path d="M11.5 17v9.5l4.5-2.8 4.5 2.8V17z" fill="#a5b4fc" />
      <circle cx="16" cy="13" r="8" fill="#fff" />
      <path
        d="m12.3 13.2 2.5 2.5 4.9-5"
        fill="none"
        stroke="#4f46e5"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
