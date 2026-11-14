import Svg, { Circle, Line, Path, Polyline } from "react-native-svg";

export type IconName =
  | "eye"
  | "eye-off"
  | "strike"
  | "download"
  | "trash"
  | "sparkle"
  | "sample"
  | "focus"
  | "plain"
  | "novel"
  | "settings"
  | "command"
  | "help"
  | "chart"
  | "sidebar"
  | "close"
  | "check"
  | "plus"
  | "search"
  | "chevron-left"
  | "chevron-right"
  | "chevron-down"
  | "book";

type IconProps = {
  name: IconName;
  size?: number;
  color: string;
  strokeWidth?: number;
};

/**
 * The web app's 24px line icons, redrawn as SVG paths. Stroke and cap style
 * are kept identical so the chrome keeps its drawn, not stock, voice.
 */
export function Icon({ name, size = 24, color, strokeWidth = 2 }: IconProps) {
  const common = {
    stroke: color,
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    fill: "none",
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === "eye" && (
        <>
          <Path {...common} d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" />
          <Circle {...common} cx={12} cy={12} r={3} />
        </>
      )}
      {name === "eye-off" && (
        <>
          <Path
            {...common}
            d="M17.94 17.94A10.6 10.6 0 0 1 12 19c-7 0-11-7-11-7a19.8 19.8 0 0 1 5.06-5.94"
          />
          <Path
            {...common}
            d="M9.9 4.24A10.5 10.5 0 0 1 12 4c7 0 11 7 11 7a19.8 19.8 0 0 1-3.16 4.19"
          />
          <Path {...common} d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
          <Line {...common} x1={1} y1={1} x2={23} y2={23} />
        </>
      )}
      {name === "strike" && (
        <>
          <Path {...common} d="M16 4H9a3 3 0 0 0-2.83 4" />
          <Path {...common} d="M14 12a4 4 0 0 1 0 8H6" />
          <Line {...common} x1={4} y1={12} x2={20} y2={12} />
        </>
      )}
      {name === "download" && (
        <>
          <Path {...common} d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <Polyline {...common} points="7 10 12 15 17 10" />
          <Line {...common} x1={12} y1={15} x2={12} y2={3} />
        </>
      )}
      {name === "trash" && (
        <>
          <Polyline {...common} points="3 6 5 6 21 6" />
          <Path {...common} d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
          <Path {...common} d="M10 11v6M14 11v6" />
          <Path {...common} d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
        </>
      )}
      {name === "sparkle" && (
        <>
          <Path {...common} d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
          <Path {...common} d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" />
        </>
      )}
      {name === "sample" && (
        <>
          <Path {...common} d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <Polyline {...common} points="14 2 14 8 20 8" />
          <Line {...common} x1={8} y1={13} x2={16} y2={13} />
          <Line {...common} x1={8} y1={17} x2={13} y2={17} />
        </>
      )}
      {name === "focus" && (
        <>
          <Circle {...common} cx={12} cy={12} r={9} />
          <Circle {...common} cx={12} cy={12} r={5} />
          <Circle {...common} cx={12} cy={12} r={1} />
        </>
      )}
      {name === "plain" && (
        <>
          <Polyline {...common} points="4 7 4 4 20 4 20 7" />
          <Line {...common} x1={9} y1={20} x2={15} y2={20} />
          <Line {...common} x1={12} y1={4} x2={12} y2={20} />
        </>
      )}
      {name === "novel" && (
        <>
          <Path {...common} d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <Path {...common} d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </>
      )}
      {name === "settings" && (
        <>
          <Line {...common} x1={4} y1={21} x2={4} y2={14} />
          <Line {...common} x1={4} y1={10} x2={4} y2={3} />
          <Line {...common} x1={12} y1={21} x2={12} y2={12} />
          <Line {...common} x1={12} y1={8} x2={12} y2={3} />
          <Line {...common} x1={20} y1={21} x2={20} y2={16} />
          <Line {...common} x1={20} y1={12} x2={20} y2={3} />
          <Line {...common} x1={1} y1={14} x2={7} y2={14} />
          <Line {...common} x1={9} y1={8} x2={15} y2={8} />
          <Line {...common} x1={17} y1={16} x2={23} y2={16} />
        </>
      )}
      {name === "command" && (
        <Path
          {...common}
          d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"
        />
      )}
      {name === "help" && (
        <>
          <Circle {...common} cx={12} cy={12} r={10} />
          <Path {...common} d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <Line {...common} x1={12} y1={17} x2={12.01} y2={17} />
        </>
      )}
      {name === "chart" && (
        <>
          <Line {...common} x1={18} y1={20} x2={18} y2={10} />
          <Line {...common} x1={12} y1={20} x2={12} y2={4} />
          <Line {...common} x1={6} y1={20} x2={6} y2={14} />
        </>
      )}
      {name === "sidebar" && (
        <>
          <Path
            {...common}
            d="M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"
          />
          <Line {...common} x1={9} y1={4} x2={9} y2={20} />
        </>
      )}
      {name === "close" && (
        <>
          <Line {...common} x1={18} y1={6} x2={6} y2={18} />
          <Line {...common} x1={6} y1={6} x2={18} y2={18} />
        </>
      )}
      {name === "check" && <Polyline {...common} points="20 6 9 17 4 12" />}
      {name === "plus" && (
        <>
          <Line {...common} x1={12} y1={5} x2={12} y2={19} />
          <Line {...common} x1={5} y1={12} x2={19} y2={12} />
        </>
      )}
      {name === "search" && (
        <>
          <Circle {...common} cx={11} cy={11} r={7} />
          <Line {...common} x1={16.5} y1={16.5} x2={21} y2={21} />
        </>
      )}
      {name === "chevron-left" && <Polyline {...common} points="15 18 9 12 15 6" />}
      {name === "chevron-right" && <Polyline {...common} points="9 18 15 12 9 6" />}
      {name === "chevron-down" && <Polyline {...common} points="6 9 12 15 18 9" />}
      {name === "book" && (
        <>
          <Path {...common} d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <Path {...common} d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </>
      )}
    </Svg>
  );
}
