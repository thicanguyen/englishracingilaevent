import React from 'react';

export const OFFICIAL_ILA_LOGO_SRC = '/assets/aistudio/image_c4aa6f53.png';

interface IlaLogoProps {
  customLogoUrl?: string | null;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<IlaLogoProps['size']>, string> = {
  sm: 'h-8 sm:h-9 px-2.5 py-1 rounded-xl',
  md: 'h-11 sm:h-12 px-3 py-1.5 rounded-2xl',
  lg: 'h-14 sm:h-16 px-4 py-2 rounded-2xl',
  xl: 'h-20 sm:h-24 px-5 py-2.5 rounded-3xl',
};

/**
 * Official ILA 30 Years brand container.
 * Always preserves exact rectangular proportions (object-contain, zero crop/stretch)
 * inside a clean white container for crisp readability across every map theme.
 */
export const IlaLogo: React.FC<IlaLogoProps> = ({
  customLogoUrl,
  alt = 'ILA 30 Years - Education for Life',
  size = 'md',
  className = '',
}) => {
  const src = customLogoUrl || OFFICIAL_ILA_LOGO_SRC;

  return (
    <div
      className={`inline-flex items-center justify-center bg-white border-2 border-white shadow-[0_6px_18px_rgba(15,23,42,0.28)] shrink-0 ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src={src}
        alt={alt}
        className="h-full w-auto max-w-none object-contain select-none pointer-events-none"
        referrerPolicy="no-referrer"
      />
    </div>
  );
};
