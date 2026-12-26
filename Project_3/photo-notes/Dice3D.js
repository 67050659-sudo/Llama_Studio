import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Polygon, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';

export default function Dice3D({ type, size = 56, value }) {
  const renderShape = () => {
    switch (type) {
      case 'D4':
        // 3D Tetrahedron (front-lit left face, shadowed right face, top highlight)
        return (
          <>
            <Polygon points="50,8 12,84 52,92" fill="#e6c37a" stroke="#5c4322" strokeWidth="2.5" strokeLinejoin="round" />
            <Polygon points="50,8 52,92 88,76" fill="#9e7438" stroke="#5c4322" strokeWidth="2.5" strokeLinejoin="round" />
            <Polygon points="50,8 12,84 36,70" fill="#f5deb3" opacity="0.35" />
          </>
        );

      case 'D6':
        // 3D Isometric Cube (top, left, right faces)
        return (
          <>
            <Polygon points="50,10 86,30 50,50 14,30" fill="#f3d799" stroke="#5c4322" strokeWidth="2.5" strokeLinejoin="round" />
            <Polygon points="14,30 50,50 50,90 14,70" fill="#cfa459" stroke="#5c4322" strokeWidth="2.5" strokeLinejoin="round" />
            <Polygon points="50,50 86,30 86,70 50,90" fill="#8f662e" stroke="#5c4322" strokeWidth="2.5" strokeLinejoin="round" />
          </>
        );

      case 'D8':
        // 3D Octahedron (4 visible triangular facets)
        return (
          <>
            <Polygon points="50,6 14,48 50,56" fill="#f3d799" stroke="#5c4322" strokeWidth="2.5" strokeLinejoin="round" />
            <Polygon points="50,6 50,56 86,48" fill="#cfa459" stroke="#5c4322" strokeWidth="2.5" strokeLinejoin="round" />
            <Polygon points="14,48 50,56 50,94" fill="#a87c3b" stroke="#5c4322" strokeWidth="2.5" strokeLinejoin="round" />
            <Polygon points="50,56 86,48 50,94" fill="#734f1e" stroke="#5c4322" strokeWidth="2.5" strokeLinejoin="round" />
          </>
        );

      case 'D10':
      case 'D100':
        // 3D Pentagonal Trapezohedron (kite facets)
        return (
          <>
            <Polygon points="50,6 14,44 38,58 50,48" fill="#f3d799" stroke="#5c4322" strokeWidth="2.2" strokeLinejoin="round" />
            <Polygon points="50,6 50,48 62,58 86,44" fill="#cfa459" stroke="#5c4322" strokeWidth="2.2" strokeLinejoin="round" />
            <Polygon points="14,44 38,58 50,94 22,68" fill="#a87c3b" stroke="#5c4322" strokeWidth="2.2" strokeLinejoin="round" />
            <Polygon points="38,58 50,48 62,58 50,94" fill="#bd8f48" stroke="#5c4322" strokeWidth="2.2" strokeLinejoin="round" />
            <Polygon points="62,58 86,44 78,68 50,94" fill="#734f1e" stroke="#5c4322" strokeWidth="2.2" strokeLinejoin="round" />
          </>
        );

      case 'D12':
        // 3D Dodecahedron (central pentagon + surrounding shaded facets)
        return (
          <>
            <Polygon points="50,8 82,24 90,58 72,88 28,88 10,58 18,24" fill="#8f662e" stroke="#5c4322" strokeWidth="2.5" strokeLinejoin="round" />
            <Polygon points="50,8 82,24 68,36 32,36 18,24" fill="#f3d799" stroke="#5c4322" strokeWidth="2" strokeLinejoin="round" />
            <Polygon points="18,24 32,36 24,62 10,58" fill="#cfa459" stroke="#5c4322" strokeWidth="2" strokeLinejoin="round" />
            <Polygon points="82,24 90,58 76,62 68,36" fill="#a87c3b" stroke="#5c4322" strokeWidth="2" strokeLinejoin="round" />
            <Polygon points="32,36 68,36 76,62 50,78 24,62" fill="#e6c37a" stroke="#5c4322" strokeWidth="2.2" strokeLinejoin="round" />
            <Polygon points="24,62 50,78 28,88 10,58" fill="#734f1e" stroke="#5c4322" strokeWidth="2" strokeLinejoin="round" />
            <Polygon points="76,62 90,58 72,88 50,78" fill="#5e3e14" stroke="#5c4322" strokeWidth="2" strokeLinejoin="round" />
          </>
        );

      case 'D20':
      default:
        // 3D Icosahedron (central triangle + surrounding shaded triangular facets)
        return (
          <>
            <Polygon points="50,6 88,28 88,72 50,94 12,72 12,28" fill="#8f662e" stroke="#5c4322" strokeWidth="2.5" strokeLinejoin="round" />
            <Polygon points="50,6 88,28 50,26" fill="#f3d799" stroke="#5c4322" strokeWidth="2" strokeLinejoin="round" />
            <Polygon points="50,6 50,26 12,28" fill="#e6c37a" stroke="#5c4322" strokeWidth="2" strokeLinejoin="round" />
            <Polygon points="12,28 50,26 28,64" fill="#cfa459" stroke="#5c4322" strokeWidth="2" strokeLinejoin="round" />
            <Polygon points="88,28 72,64 50,26" fill="#a87c3b" stroke="#5c4322" strokeWidth="2" strokeLinejoin="round" />
            <Polygon points="50,26 72,64 28,64" fill="#f5deb3" stroke="#5c4322" strokeWidth="2.2" strokeLinejoin="round" />
            <Polygon points="12,28 28,64 12,72" fill="#8f662e" stroke="#5c4322" strokeWidth="2" strokeLinejoin="round" />
            <Polygon points="88,28 88,72 72,64" fill="#6b491b" stroke="#5c4322" strokeWidth="2" strokeLinejoin="round" />
            <Polygon points="28,64 72,64 50,94" fill="#a87c3b" stroke="#5c4322" strokeWidth="2" strokeLinejoin="round" />
            <Polygon points="12,72 28,64 50,94" fill="#734f1e" stroke="#5c4322" strokeWidth="2" strokeLinejoin="round" />
            <Polygon points="72,64 88,72 50,94" fill="#5e3e14" stroke="#5c4322" strokeWidth="2" strokeLinejoin="round" />
          </>
        );
    }
  };

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        {renderShape()}
      </Svg>
      {value !== undefined && value !== null && (
        <View style={styles.valueOverlay} pointerEvents="none">
          <Text
            style={[
              styles.valueText,
              { fontSize: size * (String(value).length > 2 ? 0.24 : 0.3) },
            ]}
          >
            {value}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  valueOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  valueText: {
    fontWeight: 'bold',
    color: '#2b1b0e',
    textShadowColor: 'rgba(255, 245, 220, 0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});
