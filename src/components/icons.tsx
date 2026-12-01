import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
  strokeWidth?: number;
};

function Icon({ size = 16, strokeWidth = 1.5, ...props }: IconProps) {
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
      {...props}
    />
  );
}

export function LockIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </Icon>
  );
}

export function UnlockIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 7.5-2" />
    </Icon>
  );
}

export function TrophyIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 5h8v4a4 4 0 0 1-8 0V5Z" />
      <path d="M8 6H6a3 3 0 0 0 3 5" />
      <path d="M16 6h2a3 3 0 0 1-3 5" />
      <path d="M12 13v3" />
      <path d="M9 19h6" />
      <path d="M10 22h4" />
    </Icon>
  );
}

export function CrownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 8 7 13l5-8 5 8 4-5v11H3V8Z" />
      <path d="M3 19h18" />
    </Icon>
  );
}

export function MedalIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="14" r="6" />
      <path d="M8.5 9.5 7 2l5 3 5-3-1.5 7.5" />
    </Icon>
  );
}

export function ScrollIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 4h9a3 3 0 0 1 3 3v12a2 2 0 0 1-2 2H8" />
      <path d="M8 4a3 3 0 0 0-3 3v13" />
      <path d="M5 20a2 2 0 1 0 0 0" />
      <path d="M11 9h6M11 13h6M11 17h4" />
    </Icon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m5 12 5 5L20 7" />
    </Icon>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Icon>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 4v12" />
      <path d="m7 11 5 5 5-5" />
      <path d="M5 20h14" />
    </Icon>
  );
}

export function UploadIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 20V8" />
      <path d="m7 13 5-5 5 5" />
      <path d="M5 4h14" />
    </Icon>
  );
}

export function ResetIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </Icon>
  );
}

export function ChevronUpIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m6 14 6-6 6 6" />
    </Icon>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m6 10 6 6 6-6" />
    </Icon>
  );
}

export function CardsMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 56" className={className} aria-hidden="true">
      <g fill="none">
        <rect x="2" y="10" width="28" height="40" rx="4" fill="#fffaf1" stroke="#c5a34e" />
        <text x="16" y="36" textAnchor="middle" fill="#c5a34e" fontSize="14" fontFamily="serif">
          10
        </text>
        <rect x="22" y="6" width="28" height="40" rx="4" fill="#fffaf1" stroke="#18422d" />
        <text x="36" y="32" textAnchor="middle" fill="#18422d" fontSize="14" fontFamily="serif">
          11
        </text>
        <rect x="42" y="2" width="28" height="40" rx="4" fill="#0f2419" stroke="#c5a34e" />
        <text x="56" y="28" textAnchor="middle" fill="#c5a34e" fontSize="14" fontFamily="serif">
          12
        </text>
      </g>
    </svg>
  );
}
