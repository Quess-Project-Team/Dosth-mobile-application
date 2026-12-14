import React, { useState } from 'react';
import { View, TextInput, Pressable, Keyboard } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { COLORS } from '../../../constants/theme';
import { styles } from '../../../styles/customer/serviceSearchBar.styles';

interface ServiceSearchBarProps {
    value: string;
    onChangeText: (text: string) => void;
}

export default function ServiceSearchBar({
    value,
    onChangeText,
}: ServiceSearchBarProps) {
    const [isFocused, setIsFocused] = useState(false);

    return (
        <View
            style={[
                styles.container,
                isFocused && styles.containerFocused,
            ]}
        >
            <Ionicons
                name="search-outline"
                size={20}
                color={COLORS.primary}
            />

            <TextInput
                style={styles.input}
                value={value}
                onChangeText={onChangeText}
                placeholder="Search for a service"
                placeholderTextColor={COLORS.textSecondary}
                accessibilityLabel="Search for a service"
                underlineColorAndroid="transparent"
                returnKeyType="search"
                autoCorrect={false}
                autoCapitalize="none"
                onSubmitEditing={() => Keyboard.dismiss()}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
            />

            {value.length > 0 && (
                <Pressable
                    onPress={() => onChangeText('')}
                    accessibilityRole="button"
                    accessibilityLabel="Clear search"
                    hitSlop={8}
                >
                    <Ionicons
                        name="close-circle"
                        size={20}
                        color={COLORS.textSecondary}
                    />
                </Pressable>
            )}

        </View>
    );
}