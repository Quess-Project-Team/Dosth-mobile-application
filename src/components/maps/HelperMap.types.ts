export interface MapCoordinate {
  latitude: number;
  longitude: number;
}

export interface HelperMapProps {
  customerLocation: MapCoordinate | null;
  helperLocation: MapCoordinate | null;
  routeCoordinates?: MapCoordinate[];
  height: number;
  customerTitle?: string;
  helperTitle?: string;
  onRecenterReady?: (recenter: () => void) => void;
  locationAvailable?: boolean;
  unavailableMessage?: string;
  polylineColor?: string;
  customerPinColor?: string;
  helperPinColor?: string;
  onAvailabilityChange?: (isMapInteractive: boolean) => void;
}
