import React, { useState } from 'react';
import { Image, LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';

interface MapPreviewProps {
  lat: number;
  lng: number;
  height: number;
  zoom?: number;
  dim?: boolean;
}

const TILE = 256;

export const MapPreview: React.FC<MapPreviewProps> = ({
  lat,
  lng,
  height,
  zoom = 16,
  dim = false,
}) => {
  const [width, setWidth] = useState(0);

  const n = Math.pow(2, zoom);
  const fx = ((lng + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const fy =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  const tx = Math.floor(fx);
  const ty = Math.floor(fy);

  // 3x3 grid centred on the tile with the point; shift so the point sits in the middle
  const px = (fx - (tx - 1)) * TILE;
  const py = (fy - (ty - 1)) * TILE;
  const left = width / 2 - px;
  const top = height / 2 - py;

  const tiles: { key: string; x: number; y: number; uri: string }[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const x = (((tx + dx) % n) + n) % n;
      const y = ty + dy;
      tiles.push({
        key: `${dx}_${dy}`,
        x: (dx + 1) * TILE,
        y: (dy + 1) * TILE,
        uri: `https://tile.openstreetmap.org/${zoom}/${x}/${y}.png`,
      });
    }
  }

  const onLayout = (e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width);

  return (
    <View style={[styles.wrap, { height }]} onLayout={onLayout}>
      {width > 0 && (
        <View style={[styles.grid, { left, top }]}>
          {tiles.map((t) => (
            <Image
              key={t.key}
              source={{ uri: t.uri }}
              style={[styles.tile, { left: t.x, top: t.y }]}
            />
          ))}
        </View>
      )}
      {dim && <View style={styles.dim} pointerEvents="none" />}
      <View style={styles.pinWrap} pointerEvents="none">
        <Text style={styles.pin}>📍</Text>
      </View>
      <Text style={styles.attrib}>© OpenStreetMap</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#2B3440',
  },
  grid: {
    position: 'absolute',
    width: TILE * 3,
    height: TILE * 3,
  },
  tile: {
    position: 'absolute',
    width: TILE,
    height: TILE,
  },
  dim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(11, 13, 18, 0.35)',
  },
  pinWrap: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pin: {
    fontSize: 34,
    marginTop: -34,
  },
  attrib: {
    position: 'absolute',
    right: 6,
    bottom: 4,
    fontSize: 9,
    color: 'rgba(0,0,0,0.55)',
    backgroundColor: 'rgba(255,255,255,0.6)',
    paddingHorizontal: 4,
    borderRadius: 3,
  },
});
