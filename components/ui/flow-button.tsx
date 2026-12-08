'use client';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

type FlowButtonVariant = 'primary' | 'secondary';

interface FlowButtonProps {
  text?: string;
  href?: string;
  variant?: FlowButtonVariant;
  className?: string;
}

export function FlowButton({
  text = 'Modern Button',
  href,
  variant = 'secondary',
  className = '',
}: FlowButtonProps) {
  const baseClass =
    'group relative flex items-center justify-center gap-1 overflow-hidden rounded-full px-8 py-3 text-sm font-semibold cursor-pointer transition-all duration-600 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.95] w-full sm:w-auto';

  const variantClass =
    variant === 'primary'
      ? 'bg-white text-biru-primer hover:bg-white/90 border-[1.5px] border-white'
      : 'border-[1.5px] border-white/40 bg-transparent text-white hover:bg-white/10 hover:border-white';

  const arrowColor =
    variant === 'primary' ? 'text-biru-primer' : 'text-white';

  const content = (
    <>
      {/* Left arrow (arr-2) */}
      <ArrowRight
        className={`absolute w-4 h-4 left-[-25%] ${arrowColor} fill-none z-9 group-hover:left-4 transition-all duration-800 ease-[cubic-bezier(0.34,1.56,0.64,1)]`}
      />

      {/* Text */}
      <span className="relative z-1 -translate-x-3 group-hover:translate-x-3 transition-all duration-800 ease-out">
        {text}
      </span>

      {/* Circle */}
      <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-[50%] opacity-0 group-hover:w-56 group-hover:h-56 group-hover:opacity-100 transition-all duration-800 ease-[cubic-bezier(0.19,1,0.22,1)]" />

      {/* Right arrow (arr-1) */}
      <ArrowRight
        className={`absolute w-4 h-4 right-4 ${arrowColor} fill-none z-9 group-hover:right-[-25%] transition-all duration-800 ease-[cubic-bezier(0.34,1.56,0.64,1)]`}
      />
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={`${baseClass} ${variantClass} ${className}`}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      className={`${baseClass} ${variantClass} ${className}`}
    >
      {content}
    </button>
  );
}
