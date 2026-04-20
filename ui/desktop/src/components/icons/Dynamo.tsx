import React from 'react';

export function Dynamo({ className = '' }) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" opacity="0.2" />
      <path
        d="M12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2Z"
        stroke="url(#dynamo_grad)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="4 4"
      />
      <path
        d="M12 6V10M12 14V18M6 12H10M14 12H18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="3" fill="var(--color-dynamo-energy)" />
      <defs>
        <linearGradient id="dynamo_grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--color-dynamo-blue)" />
          <stop offset="1" stopColor="var(--color-dynamo-violet)" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function DynamoEnergy({ className = '' }) {
  return (
    <svg
      width="100"
      height="100"
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <g className="animate-spin-slow">
        <circle cx="50" cy="50" r="40" stroke="url(#dynamo_grad_big)" strokeWidth="0.5" strokeDasharray="10 20" />
      </g>
      <g className="animate-reverse-spin">
        <circle cx="50" cy="50" r="30" stroke="url(#dynamo_grad_big)" strokeWidth="1" strokeDasharray="5 15" opacity="0.5" />
      </g>
      <circle cx="50" cy="50" r="10" fill="url(#dynamo_grad_big)" />
      <defs>
        <linearGradient id="dynamo_grad_big" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--color-dynamo-blue)" />
          <stop offset="1" stopColor="var(--color-dynamo-violet)" />
        </linearGradient>
      </defs>
    </svg>
  );
}
