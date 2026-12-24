import { Image } from 'react-native';

export default function DosthMark({ size = 48 }: { size?: number }) {
  return (
    <Image
      source={require('../../../../assets/icon.png')}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityLabel="Dosth logo"
    />
  );
}
