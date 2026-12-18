import React from 'react';

interface BrandLogoProps {
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ className = '' }) => {
  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      aria-hidden="true"
    >
      <span className="violet-pulse-dot block w-2 h-2 rounded-full bg-[#8B5CF6]" />
    </span>
  );
};
