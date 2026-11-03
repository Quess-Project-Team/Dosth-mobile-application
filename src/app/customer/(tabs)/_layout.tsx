import { Redirect, Tabs } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { useAuth } from '../../../context/authContext';

export default function CustomerTabLayout() {
const { user, isLoading } = useAuth();

if (isLoading) {
return ( <View style={styles.container}> <ActivityIndicator size="large" /> </View>
);
}

if (!user) {
return <Redirect href="/(auth)/login" />;
}

if (user.role !== 'CUSTOMER') {
return <Redirect href="/helper/(tabs)" />;
}

return (
<Tabs screenOptions={{ headerShown: true }}>
<Tabs.Screen
name="index"
options={{ title: 'Home', tabBarLabel: 'Home' }}
/>
<Tabs.Screen
name="profile"
options={{ title: 'Profile', tabBarLabel: 'Profile' }}
/> </Tabs>
);
}

const styles = StyleSheet.create({
container: {
flex: 1,
justifyContent: 'center',
alignItems: 'center',
},
});
