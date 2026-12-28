import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ size = 14, strokeWidth = 2.2, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const Plus = (p: IconProps) => <Icon {...p}><path d="M12 5v14M5 12h14" /></Icon>;
export const Minus = (p: IconProps) => <Icon {...p}><path d="M5 12h14" /></Icon>;
export const ChevronUp = (p: IconProps) => <Icon {...p}><path d="M6 15l6-6 6 6" /></Icon>;
export const ChevronDown = (p: IconProps) => <Icon {...p}><path d="M6 9l6 6 6-6" /></Icon>;
export const ChevronLeft = (p: IconProps) => <Icon {...p}><path d="M15 6l-6 6 6 6" /></Icon>;
export const ChevronRight = (p: IconProps) => <Icon {...p}><path d="M9 6l6 6-6 6" /></Icon>;
export const Close = (p: IconProps) => <Icon {...p}><path d="M6 6l12 12M18 6L6 18" /></Icon>;
export const Search = (p: IconProps) => <Icon {...p}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></Icon>;
export const Reset = (p: IconProps) => <Icon {...p}><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4v4h4" /></Icon>;
export const Alert = (p: IconProps) => <Icon strokeWidth={2.6} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5v.01" /></Icon>;
export const Check = (p: IconProps) => <Icon strokeWidth={2.6} {...p}><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.7 2.7L16 9.8" /></Icon>;
export const ArrowUp = (p: IconProps) => <Icon strokeWidth={2.6} {...p}><path d="M12 19V5M6 11l6-6 6 6" /></Icon>;
export const Copy = (p: IconProps) => <Icon {...p}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></Icon>;
export const Trash = (p: IconProps) => <Icon {...p}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></Icon>;
export const Clipboard = (p: IconProps) => <Icon {...p}><rect x="8" y="3" width="8" height="4" rx="1" /><path d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2" /></Icon>;
export const Grip = (p: IconProps) => (
  <Icon {...p} stroke="none" fill="currentColor">
    <circle cx="9" cy="6" r="1.7" /><circle cx="15" cy="6" r="1.7" /><circle cx="9" cy="12" r="1.7" /><circle cx="15" cy="12" r="1.7" /><circle cx="9" cy="18" r="1.7" /><circle cx="15" cy="18" r="1.7" />
  </Icon>
);
export const Info = (p: IconProps) => <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.5v.01" /></Icon>;
export const Pause = (p: IconProps) => <Icon strokeWidth={2.8} {...p}><path d="M9 6.5v11M15 6.5v11" /></Icon>;
export const Play = (p: IconProps) => (
  <Icon {...p} stroke="none" fill="currentColor"><path d="M8.5 5.6c0-.8.9-1.3 1.5-.9l8.6 5.6c.6.4.6 1.3 0 1.7L10 17.6c-.6.4-1.5-.1-1.5-.9z" /></Icon>
);
export const External = (p: IconProps) => <Icon {...p}><path d="M14 5h5v5M19 5l-8 8M17 14v4a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h4" /></Icon>;
export const Lock = (p: IconProps) => <Icon {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></Icon>;
export const Clock = (p: IconProps) => <Icon strokeWidth={2.4} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7.5V12l3 2" /></Icon>;
export const Calendar = (p: IconProps) => <Icon {...p}><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></Icon>;
export const ArrowRight = (p: IconProps) => <Icon strokeWidth={2.4} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></Icon>;
/** Casilla redonda de "sesión hecha": el círculo siempre, la palomita cuando está hecha (o al pasar el cursor). */
export const DoneMark = (p: IconProps) => <Icon strokeWidth={2.6} {...p}><circle className="donemark__ring" cx="12" cy="12" r="9.5" /><path className="donemark__tick" d="M7.8 12.4l2.9 2.9 5.6-5.8" /></Icon>;
/** Casilla "hecha en parte": el círculo con una raya (estado intermedio). */
export const PartialMark = (p: IconProps) => <Icon strokeWidth={2.6} {...p}><circle className="donemark__ring" cx="12" cy="12" r="9.5" /><path className="donemark__dash" d="M8 12h8" /></Icon>;
export const Download = (p: IconProps) => <Icon {...p}><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14" /></Icon>;
export const Upload = (p: IconProps) => <Icon {...p}><path d="M12 15.5V4.5M7 9l5-5 5 5M5 19.5h14" /></Icon>;
export const Backup = (p: IconProps) => <Icon {...p}><path d="M6 19.5h12a2 2 0 0 0 2-2V8.5l-4-4H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2Z" /><path d="M8 4.5v4h7v-4M8 19.5v-6h8v6" /></Icon>;
export const Report = (p: IconProps) => <Icon {...p}><path d="M7 3.5h7l4 4v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z" /><path d="M14 3.5v4h4M9 17v-3M12 17v-5M15 17v-2" /></Icon>;
export const Tick = (p: IconProps) => <Icon strokeWidth={2.6} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>;
export const Help = (p: IconProps) => <Icon {...p}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4v.6M12 16.8v.01" /></Icon>;
export const NewPlan = (p: IconProps) => <Icon {...p}><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4M12 12.5v5M9.5 15h5" /></Icon>;
export const Swap = (p: IconProps) => <Icon {...p}><path d="M4 8h15M15.5 4.5 19 8l-3.5 3.5M20 16H5M8.5 12.5 5 16l3.5 3.5" /></Icon>;
export const InstallApp = (p: IconProps) => <Icon {...p}><rect x="6.5" y="2.5" width="11" height="19" rx="2.5" /><path d="M12 7v7.5M9 11.5l3 3 3-3M10.5 18.5h3" /></Icon>;
export const Share = (p: IconProps) => <Icon {...p}><path d="M12 15V3.5M8 7.5l4-4 4 4M8.5 10.5H6.5a1.5 1.5 0 0 0-1.5 1.5v7.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V12a1.5 1.5 0 0 0-1.5-1.5h-2" /></Icon>;
export const AddSquare = (p: IconProps) => <Icon {...p}><rect x="4" y="4" width="16" height="16" rx="3.5" /><path d="M12 8.5v7M8.5 12h7" /></Icon>;
