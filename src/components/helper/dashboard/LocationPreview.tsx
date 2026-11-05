import { StyleSheet, View, useWindowDimensions } from 'react-native';

const GRID_COLOR = '#D6DED3';
const MAP_BACKGROUND = '#E9EFE7';
const PRIMARY = '#117C72';

const GRID_COLUMNS = 8;

export default function LocationPreview() {
  const { width } = useWindowDimensions();

  const mapHeight = width * 1.05;
  const cellSize = width / GRID_COLUMNS;
  const gridRows = Math.ceil(mapHeight / cellSize);

  const outerSize = width * 0.86;
  const innerSize = width * 0.49;
  const markerSize = 30;

  return (
    <View style={[styles.container, { height: mapHeight }]}>
      {/* Square grid */}
      <View style={styles.grid}>
        {Array.from({ length: gridRows }).map((_, row) => (
          <View key={`row-${row}`} style={styles.gridRow}>
            {Array.from({ length: GRID_COLUMNS }).map((_, col) => (
              <View
                key={`cell-${row}-${col}`}
                style={[
                  styles.gridCell,
                  {
                    width: cellSize,
                    height: cellSize,
                  },
                ]}
              />
            ))}
          </View>
        ))}
      </View>

      {/* Centered location indicator */}
      <View style={styles.locationArea}>
        <View
          style={[
            styles.outerCircle,
            {
              width: outerSize,
              height: outerSize,
              borderRadius: outerSize / 2,
            },
          ]}
        >
          <View
            style={[
              styles.innerCircle,
              {
                width: innerSize,
                height: innerSize,
                borderRadius: innerSize / 2,
              },
            ]}
          >
            <View
              style={[
                styles.marker,
                {
                  width: markerSize,
                  height: markerSize,
                  borderRadius: markerSize / 2,
                },
              ]}
            >
              <View style={styles.markerDot} />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: MAP_BACKGROUND,
    overflow: 'hidden',
    position: 'relative',
  },
  grid: {
    ...StyleSheet.absoluteFill,
  },
  gridRow: {
    flexDirection: 'row',
  },
  gridCell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: GRID_COLOR,
  },
  locationArea: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerCircle: {
    borderWidth: 2,
    borderColor: 'rgba(17, 124, 114, 0.30)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerCircle: {
    borderWidth: 2,
    borderColor: 'rgba(17, 124, 114, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  marker: {
    backgroundColor: PRIMARY,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    elevation: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  markerDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
});