
module.exports = ({ config }) => {
  const androidGoogleMapsApiKey =
    process.env.DOSTH_GOOGLE_MAPS_ANDROID_SDK_KEY;

  const iosGoogleMapsApiKey =
    process.env.DOSTH_GOOGLE_MAPS_IOS_SDK_KEY;

  // Remove any existing react-native-maps plugin entry
  const existingPlugins = config.plugins || [];

  const otherPlugins = existingPlugins.filter((plugin) => {
    const pluginName = Array.isArray(plugin) ? plugin[0] : plugin;
    return pluginName !== 'react-native-maps';
  });

  return {
    ...config,
    plugins: [
      ...otherPlugins,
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
