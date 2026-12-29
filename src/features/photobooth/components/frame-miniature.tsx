import { FrameId } from "../enums";

type FrameMiniatureProps = {
  frameId: FrameId;
  className?: string;
};

const PHOTO = "rgba(120, 96, 72, 0.55)";

/** Tiny tactile illustration of each frame, drawn in SVG for the frame picker chips. */
export function FrameMiniature({ frameId, className }: FrameMiniatureProps) {
  return (
    <svg viewBox="0 0 44 64" aria-hidden="true" focusable="false" className={className}>
      {frameId === FrameId.ThermalReceipt && (
        <>
          <path
            d="M3 4l2.4-2.4L7.8 4l2.4-2.4L12.6 4l2.4-2.4L17.4 4l2.4-2.4L22.2 4l2.4-2.4L27 4l2.4-2.4L31.8 4l2.4-2.4L36.2 4l2.4-2.4L41 4v56l-2.4 2.4-2.4-2.4-2.4 2.4-2.4-2.4-2.4 2.4L27 60l-2.4 2.4-2.4-2.4-2.4 2.4-2.4-2.4-2.4 2.4L12.6 60l-2.4 2.4L7.8 60l-2.4 2.4L3 60Z"
            fill="#f7f1e4"
            stroke="#5b4630"
            strokeWidth="1.2"
          />
          <circle cx="22" cy="11" r="3" fill="none" stroke="#2b2118" strokeWidth="1" />
          {[17, 30, 43].map((y) => (
            <rect key={y} x="8" y={y} width="28" height="11" rx="0.6" fill={PHOTO} stroke="#2b2118" strokeWidth="0.8" />
          ))}
          <path d="M10 57h24" stroke="#2b2118" strokeWidth="1.2" strokeDasharray="2 2" />
        </>
      )}
      {frameId === FrameId.TheaterTicket && (
        <>
          <rect x="3" y="2" width="38" height="60" rx="3" fill="#5e1119" />
          {[10, 18, 26, 34, 42, 50, 58].map((y) => (
            <g key={y} fill="#f3e8d4">
              <circle cx="3" cy={y} r="1.7" />
              <circle cx="41" cy={y} r="1.7" />
            </g>
          ))}
          <path d="M9 8h26M9 12h14M27 12h8" stroke="#ebcf9a" strokeWidth="1" strokeLinecap="round" />
          <rect x="6.5" y="16" width="31" height="42" rx="1.5" fill="#f6ebd7" />
          {[18.5, 27.5, 36.5, 45.5].map((y) => (
            <rect key={y} x="9" y={y} width="26" height="7.5" fill={PHOTO} stroke="#5e1119" strokeWidth="0.8" />
          ))}
        </>
      )}
      {frameId === FrameId.NowPlaying && (
        <>
          <rect x="3" y="2" width="38" height="60" rx="5" fill="#1d1c1e" />
          {[6, 18, 30].map((y) => (
            <rect key={y} x="7" y={y} width="30" height="11" rx="2.5" fill={PHOTO} />
          ))}
          <path d="M8 46h15" stroke="#f5f2ec" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M8 50h10" stroke="#a5a1a8" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M8 55h28" stroke="rgba(255,255,255,0.25)" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="16" cy="55" r="1.4" fill="#f5f2ec" />
          <circle cx="22" cy="60" r="0" fill="none" />
        </>
      )}
      {frameId === FrameId.ScallopedBow && (
        <>
          <rect x="3" y="2" width="38" height="60" rx="2" fill="#faf5ec" />
          <path
            d="M6 5c1.5-2 3.5-2 5 0 1.5-2 3.5-2 5 0 1.5-2 3.5-2 5 0 1.5-2 3.5-2 5 0 1.5-2 3.5-2 5 0 1.5-2 3.5-2 5 0 2 1.5 2 3.5 0 5 2 1.5 2 3.5 0 5v36c2 1.5 2 3.5 0 5-1.5 2-3.5 2-5 0-1.5 2-3.5 2-5 0-1.5 2-3.5 2-5 0-1.5 2-3.5 2-5 0-1.5 2-3.5 2-5 0-1.5 2-3.5 2-5 0-2-1.5-2-3.5 0-5V10c-2-1.5-2-3.5 0-5Z"
            fill="none"
            stroke="#2b2a2d"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          {[13, 27, 41].map((y) => (
            <rect key={y} x="10" y={y} width="24" height="11" rx="0.8" fill={PHOTO} stroke="#2b2a2d" strokeWidth="0.8" />
          ))}
          <path
            d="M22 8.5c-2.2-2.4-5-1.8-5 .3s3 2 5-.3Zm0 0c2.2-2.4 5-1.8 5 .3s-3 2-5-.3Z"
            fill="rgba(224,148,156,0.5)"
            stroke="#2b2a2d"
            strokeWidth="0.9"
          />
          <path
            d="M22 56c-2.2-2.4-5-1.8-5 .3s3 2 5-.3Zm0 0c2.2-2.4 5-1.8 5 .3s-3 2-5-.3Z"
            fill="rgba(224,148,156,0.5)"
            stroke="#2b2a2d"
            strokeWidth="0.9"
          />
        </>
      )}
      {frameId === FrameId.ClassicGrid && (
        <>
          <rect x="1.5" y="8" width="41" height="48" rx="1" fill="#fdfbf7" stroke="#cfc6b6" strokeWidth="1" />
          {[
            [5, 12],
            [23, 12],
            [5, 29],
            [23, 29],
          ].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="16" height="15" fill={PHOTO} stroke="#8a7c68" strokeWidth="0.6" />
          ))}
          <path d="M12 51c4-3 8 1 12-1s6 0 9-1" fill="none" stroke="#2a2724" strokeWidth="1.1" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
