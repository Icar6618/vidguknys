import React, { useState } from 'react';
import { Image, LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';

interface MapPreviewProps {
  lat: number;
  lng: number;
  peerLat?: number;
  peerLng?: number;
  height: number;
  zoom?: number;
  dim?: boolean;
}

const TILE = 256;

export function getWalkInfo(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
) {
  const R = 6371000; // meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const meters = Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  const walkMinutes = Math.max(1, Math.round(meters / 80)); // ~4.8 km/h walking
  const distanceLabel =
    meters < 1000 ? `${meters} м` : `${(meters / 1000).toFixed(1)} км`;

  return { meters, walkMinutes, distanceLabel };
}

function project(lat: number, lng: number, zoom: number) {
  const n = Math.pow(2, zoom);
  const fx = ((lng + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const fy =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) *
    n;
  return { fx, fy, n };
}

export const MapPreview: React.FC<MapPreviewProps> = ({
  lat,
  lng,
  peerLat,
  peerLng,
  height,
  zoom,
  dim = false,
}) => {
  const [width, setWidth] = useState(0);

  const hasPeer = peerLat !== undefined && peerLng !== undefined;
  const centerLat = hasPeer ? (lat + peerLat!) / 2 : lat;
  const centerLng = hasPeer ? (lng + peerLng!) / 2 : lng;

  let resolvedZoom = zoom ?? 16;
  if (hasPeer && zoom === undefined) {
    const { meters } = getWalkInfo(lat, lng, peerLat!, peerLng!);
    if (meters > 2500) resolvedZoom = 13;
    else if (meters > 1000) resolvedZoom = 14;
    else resolvedZoom = 15;
  }

  const centerProj = project(centerLat, centerLng, resolvedZoom);
  const tx = Math.floor(centerProj.fx);
  const ty = Math.floor(centerProj.fy);

  const centerPx = (centerProj.fx - (tx - 1)) * TILE;
  const centerPy = (centerProj.fy - (ty - 1)) * TILE;
  const left = width / 2 - centerPx;
  const top = height / 2 - centerPy;

  const toScreen = (pLat: number, pLng: number) => {
    const p = project(pLat, pLng, resolvedZoom);
    return {
      x: width / 2 + (p.fx - centerProj.fx) * TILE,
      y: height / 2 + (p.fy - centerProj.fy) * TILE,
    };
  };

  const myPos = width > 0 ? toScreen(lat, lng) : null;
  const peerPos = width > 0 && hasPeer ? toScreen(peerLat!, peerLng!) : null;

  let lineStyle: {
    left: number;
    top: number;
    width: number;
    angle: number;
  } | null = null;

  if (myPos && peerPos) {
    const dx = peerPos.x - myPos.x;
    const dy = peerPos.y - myPos.y;
    const len = Math.hypot(dx, dy);
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    lineStyle = {
      left: (myPos.x + peerPos.x) / 2 - len / 2,
      top: (myPos.y + peerPos.y) / 2 - 1.5,
      width: len,
      angle,
    };
  }

  const tiles: { key: string; x: number; y: number; uri: string }[] = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const x = (((tx + dx) % centerProj.n) + centerProj.n) % centerProj.n;
      const y = ty + dy;
      tiles.push({
        key: `${dx}_${dy}`,
        x: (dx + 1) * TILE,
        y: (dy + 1) * TILE,
        uri: `https://tile.openstreetmap.org/${resolvedZoom}/${x}/${y}.png`,
      });
    }
  }

  const onLayout = (e: LayoutChangeEvent) =>
    setWidth(e.nativeEvent.layout.width);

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

      {lineStyle && (
        <View
          pointerEvents="none"
          style={[
            styles.routeLine,
            {
              left: lineStyle.left,
              top: lineStyle.top,
              width: lineStyle.width,
              transform: [{ rotate: `${lineStyle.angle}deg` }],
            },
          ]}
        />
      )}

      {!hasPeer && (
        <View style={styles.pinWrap} pointerEvents="none">
          <Text style={styles.pin}>📍</Text>
        </View>
      )}

      {hasPeer && myPos && (
        <View
          pointerEvents="none"
          style={[styles.markerWrap, { left: myPos.x - 18, top: myPos.y - 18 }]}
        >
          <View style={styles.myDotOuter}>
            <View style={styles.myDot} />
          </View>
          <Text style={styles.markerTag}>Ви</Text>
        </View>
      )}

      {hasPeer && peerPos && (
        <View
          pointerEvents="none"
          style={[
            styles.markerWrap,
            { left: peerPos.x - 24, top: peerPos.y - 26 },
          ]}
        >
          <Text style={styles.peerPin}>📍</Text>
          <Text style={styles.markerTagPeer}>Тут</Text>
        </View>
      )}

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
  routeLine: {
    position: 'absolute',
    height: 3,
    borderRadius: 2,
    backgroundColor: '#38D4FF',
    opacity: 0.9,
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
  markerWrap: {
    position: 'absolute',
    alignItems: 'center',
  },
  myDotOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(56, 212, 255, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  myDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#38D4FF',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  peerPin: {
    fontSize: 26,
  },
  markerTag: {
    marginTop: 2,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: 'rgba(11, 13, 18, 0.8)',
    color: '#7CE4FF',
    fontSize: 10,
    fontWeight: '600',
  },
  markerTagPeer: {
    marginTop: -2,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: 'rgba(11, 13, 18, 0.8)',
    color: '#F5F4F0',
    fontSize: 10,
    fontWeight: '600',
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
