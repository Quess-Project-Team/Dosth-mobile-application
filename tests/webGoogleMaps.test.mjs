import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (relPath) => fs.readFileSync(path.join(root, relPath), 'utf8');

test('native and shared map modules do not import @vis.gl/react-google-maps', () => {
  const nonWebFiles = [
    'src/components/maps/HelperMap.types.ts',
    'src/components/maps/HelperMap.tsx',
    'src/components/customer/CustomerLiveTrackingMap.tsx',
    'src/components/helper/jobs/HelperRouteMap.tsx',
  ];

  for (const file of nonWebFiles) {
    const content = read(file);
    assert.equal(
      content.includes('@vis.gl/react-google-maps'),
      false,
      `${file} must not import @vis.gl/react-google-maps directly`
    );
  }
});

test('HelperMap.web.tsx uses @vis.gl/react-google-maps with env keys, DEMO_MAP_ID, and error handling', () => {
  const webMap = read('src/components/maps/HelperMap.web.tsx');

  assert.match(webMap, /from '@vis\.gl\/react-google-maps'/);
  assert.match(webMap, /APIProvider/);
  assert.match(webMap, /Map as GoogleMap/);
  assert.match(webMap, /AdvancedMarker/);
  assert.match(webMap, /Pin/);
  assert.match(webMap, /useMap/);
  assert.match(webMap, /Polyline/);
  assert.match(webMap, /EXPO_PUBLIC_GOOGLE_MAPS_WEB_KEY/);
  assert.match(webMap, /EXPO_PUBLIC_GOOGLE_MAPS_MAP_ID/);
  assert.match(webMap, /DEMO_MAP_ID/);
  assert.match(webMap, /gm_authFailure/);
  assert.match(webMap, /onError=\{handleApiError\}/);
});

test('CustomerLiveTrackingMap preserves native map and delegates web to HelperMap', () => {
  const customerMap = read('src/components/customer/CustomerLiveTrackingMap.tsx');
  assert.match(customerMap, /require\('react-native-maps'\)/);
  assert.match(customerMap, /import HelperMap from '\.\.\/maps\/HelperMap'/);
  assert.match(customerMap, /Platform\.OS === 'web'/);
  assert.match(customerMap, /Recenter/);
});

test('HelperRouteMap preserves native map, backend route fetching, and delegates web to HelperMap', () => {
  const routeMap = read('src/components/helper/jobs/HelperRouteMap.tsx');
  assert.match(routeMap, /require\('react-native-maps'\)/);
  assert.match(routeMap, /import HelperMap from '\.\.\/\.\.\/maps\/HelperMap'/);
  assert.match(routeMap, /helperService\.getRoute/);
  assert.match(routeMap, /decodeEncodedPolyline/);
  assert.match(routeMap, /Open directions/);
});

test('.env.example declares empty placeholders for web Google Maps keys', () => {
  const envExample = read('.env.example');
  assert.match(envExample, /^EXPO_PUBLIC_GOOGLE_MAPS_WEB_KEY=$/m);
  assert.match(envExample, /^EXPO_PUBLIC_GOOGLE_MAPS_MAP_ID=$/m);
});
