module.exports = ({ config }) => {
  const androidGoogleMapsApiKey = process.env.DOSTH_GOOGLE_MAPS_ANDROID_SDK_KEY;
  const iosGoogleMapsApiKey = process.env.DOSTH_GOOGLE_MAPS_IOS_SDK_KEY;

  return {
    ...config,
    plugins: [
      ...(config.plugins || []).filter((plugin) => plugin !== 'react-native-maps'),
      [
        'react-native-maps',
        {
          ...(androidGoogleMapsApiKey ? { androidGoogleMapsApiKey } : {}),
          ...(iosGoogleMapsApiKey ? { iosGoogleMapsApiKey } : {}),
        },
      ],
    ],
  };
};
