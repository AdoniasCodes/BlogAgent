export function ContentFlowLogo({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 150 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M6.13636 0.204544L0 12L6.13636 23.7955L12.2727 12L6.13636 0.204544ZM2.59091 12L6.13636 5.65909L9.68182 12L6.13636 18.3409L2.59091 12Z"
        fill="currentColor"
      />
      <path
        d="M17.8636 0.204544L11.7273 12L17.8636 23.7955L24 12L17.8636 0.204544ZM14.4545 12L17.8636 5.65909L21.4091 12L17.8636 18.3409L14.4545 12Z"
        fill="currentColor"
      />
      <text
        x="30"
        y="17"
        fontFamily="'Space Grotesk', sans-serif"
        fontSize="18"
        fontWeight="bold"
        fill="currentColor"
        className="font-headline"
      >
        ContentFlow AI
      </text>
    </svg>
  );
}
