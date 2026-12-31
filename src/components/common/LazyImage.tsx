import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, Image, View, type ImageProps, type StyleProp, type ViewStyle } from 'react-native';

// Loads the picture only once its space is on, or close to, the screen.
export default function LazyImage(props: ImageProps) {
  const ref = useRef<React.ComponentRef<typeof View>>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const check = () =>
      ref.current?.measureInWindow((x, y, width, height) => {
        const screen = Dimensions.get('window');
        if (width > 0 && y < screen.height * 1.25 && y + height > 0 && x < screen.width * 1.25) {
          setVisible(true);
        }
      });
    const timer = setInterval(check, 250);
    return () => clearInterval(timer);
  }, [visible]);

  if (visible) return <Image {...props} />;
  return <View ref={ref} collapsable={false} style={props.style as StyleProp<ViewStyle>} />;
}
