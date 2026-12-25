import React from 'react';
import Svg, { G, Path } from 'react-native-svg';

// Geometry copied from the exported Figma icons in assets/figma/*.svg (stroke colour is a prop).
const base = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export function SearchIcon({ color = '#ffffff', size = 23 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="-3.7 -3.7 23.02 23.02" stroke={color} strokeWidth={1.4375} {...base}>
      <G>
        <Path d="M12.6021 6.66042C12.6021 9.94191 9.94191 12.6021 6.66042 12.6021C3.37892 12.6021 0.71875 9.94191 0.71875 6.66042C0.71875 3.37892 3.37892 0.71875 6.66042 0.71875C9.94191 0.71875 12.6021 3.37892 12.6021 6.66042Z" />
        <Path d="M10.9729 10.9729L14.9021 14.9021" />
      </G>
    </Svg>
  );
}

export function SortIcon({ color = '#676767', size = 21 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="-2 -3.7 21.06 21.06" stroke={color} strokeWidth={1.3125} {...base}>
      <Path d="M4.15625 12.9062V0.65625M7.65625 4.15625L4.15625 0.65625L0.65625 4.15625M12.9062 0.65625V12.9062M16.4062 9.40625L12.9062 12.9062L9.40625 9.40625" />
    </Svg>
  );
}

export function GridIcon({ color = '#171717', size = 23 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="-2.2 -2.2 23.09 23.09" stroke={color} strokeWidth={1.4375} {...base}>
      <Path d="M2.15625 0.71875H5.98958C6.78349 0.71875 7.42708 1.36234 7.42708 2.15625V5.98958C7.42708 6.78349 6.78349 7.42708 5.98958 7.42708H2.15625C1.36234 7.42708 0.71875 6.78349 0.71875 5.98958V2.15625C0.71875 1.36234 1.36234 0.71875 2.15625 0.71875Z" />
      <Path d="M12.6979 0.71875H16.5313C17.3252 0.71875 17.9688 1.36234 17.9688 2.15625V5.98958C17.9688 6.78349 17.3252 7.42708 16.5313 7.42708H12.6979C11.904 7.42708 11.2604 6.78349 11.2604 5.98958V2.15625C11.2604 1.36234 11.904 0.71875 12.6979 0.71875Z" />
      <Path d="M2.15625 11.2604H5.98958C6.78349 11.2604 7.42708 11.904 7.42708 12.6979V16.5313C7.42708 17.3252 6.78349 17.9688 5.98958 17.9688H2.15625C1.36234 17.9688 0.71875 17.3252 0.71875 16.5313V12.6979C0.71875 11.904 1.36234 11.2604 2.15625 11.2604Z" />
      <Path d="M12.6979 11.2604H16.5313C17.3252 11.2604 17.9688 11.904 17.9688 12.6979V16.5313C17.9688 17.3252 17.3252 17.9688 16.5313 17.9688H12.6979C11.904 17.9688 11.2604 17.3252 11.2604 16.5313V12.6979C11.2604 11.904 11.904 11.2604 12.6979 11.2604Z" />
    </Svg>
  );
}

export function ListIcon({ color = '#171717', size = 23 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" stroke={color} strokeWidth={1.4375} {...base}>
      <Path d="M5 6h14M5 12h14M5 18h14" />
    </Svg>
  );
}

export function FilterIcon({ color = '#676767', size = 23 }: { color?: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="-3.4 -3.4 24.53 24.53" stroke={color} strokeWidth={1.4375} {...base}>
      <Path d="M0.71875 0.71875H17.0104V3.68958L10.7812 9.82292V15.0937L6.94792 17.0104V9.91875L0.71875 3.68958V0.71875Z" />
    </Svg>
  );
}
