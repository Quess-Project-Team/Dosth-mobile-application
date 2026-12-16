import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Image,
    Modal,
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { styles } from '../../../styles/customer/subcategorySheet.styles';
import { customerCatalogService } from '../../../services/customerCatalogService';
import { sortCategoryTasks } from '../../../utils/catalogOrdering';
import { parseApiError } from '../../../utils/apiError';
import { getServiceImage } from '../../../constants/serviceImages';

import type {
    CategoryTask,
    ServiceCategory,
} from '../../../types/customer';

import CatalogServiceImage from './CatalogServiceImage';

interface SubcategorySheetProps {
    category: ServiceCategory;
    onClose: () => void;
    onSelectTask: (task: CategoryTask) => void;
    onContinue: () => void;
}

type TaskLoadState =
    | { status: 'loading' }
    | { status: 'success'; tasks: CategoryTask[] }
    | { status: 'error'; message: string };

export default function SubcategorySheet({
    category,
    onClose,
    onSelectTask,
    onContinue,
}: SubcategorySheetProps) {
    const [loadState, setLoadState] =
        useState<TaskLoadState>({
            status: 'loading',
        });

    const [retryCount, setRetryCount] = useState(0);

    const categoryId = category.id;

    const isInstantHelp = category.name
        .trim()
        .toLowerCase()
        .includes('emerg');

    const displayCategoryName = isInstantHelp
        ? 'Instant Help by Dosth'
        : category.name;

    useEffect(() => {
        let isActive = true;

        const loadTasks = async () => {
            try {
                const response =
                    await customerCatalogService.listCategoryTasks(
                        categoryId
                    );
                if (!isActive) return;

                const activeTasks = sortCategoryTasks(
                    response.filter(
                        (task) =>
                            task.active &&
                            task.categoryId === categoryId
                    )
                );

                setLoadState({
                    status: 'success',
                    tasks: activeTasks,
                });
            } catch (error) {
                if (!isActive) return;

                setLoadState({
                    status: 'error',
                    message: parseApiError(error).userMessage,
                });
            }
        };

        void loadTasks();

        return () => {
            isActive = false;
        };
    }, [categoryId, retryCount]);

    const handleRetry = () => {
        setLoadState({ status: 'loading' });
        setRetryCount((previous) => previous + 1);
    };

    return (
        <Modal
            visible
            transparent
            animationType="slide"
            onRequestClose={onClose}
        >
            <View style={styles.backdrop}>
                <Pressable
                    style={styles.dismissArea}
                    onPress={onClose}
                    accessible={false}
                />

                <View
                    style={styles.sheet}
                    accessibilityViewIsModal
                >
                    <View style={styles.handle} />

                    <View style={styles.header}>
                        <Text
                            style={styles.title}
                            accessibilityRole="header"
                        >
                            Choose a service
                        </Text>

                        <Pressable
                            style={styles.closeButton}
                            onPress={onClose}
                            accessibilityRole="button"
                            accessibilityLabel="Close service selection"
                        >
                            <Ionicons
                                name="close"
                                size={24}
                                color="#392276"
                            />
                        </Pressable>
                    </View>

                    <Text style={styles.categoryName}>
                        {displayCategoryName}
                    </Text>

                    <ScrollView
                        style={styles.scroll}
                        showsVerticalScrollIndicator={false}
                    >
                        {loadState.status === 'loading' ? (
                            <View style={styles.stateContainer}>
                                <ActivityIndicator
                                    size="large"
                                    color="#392276"
                                />

                                <Text style={styles.stateText}>
                                    Loading available services...
                                </Text>
                            </View>
                        ) : loadState.status === 'error' ? (
                            <View style={styles.stateContainer}>
                                <Ionicons
                                    name="alert-circle-outline"
                                    size={42}
                                    color="#6D4DB3"
                                />

                                <Text style={styles.stateTitle}>
                                    Unable to load services
                                </Text>

                                <Text style={styles.stateText}>
                                    {loadState.message}
                                </Text>

                                <Pressable
                                    style={styles.retryButton}
                                    onPress={handleRetry}
                                    accessibilityRole="button"
                                >
                                    <Text style={styles.retryText}>
                                        Try again
                                    </Text>
                                </Pressable>
                            </View>
                        ) : loadState.tasks.length === 0 ? (
                            <View style={styles.stateContainer}>
                                <Ionicons
                                    name="grid-outline"
                                    size={42}
                                    color="#6D4DB3"
                                />

                                <Text style={styles.stateTitle}>
                                    No specific services available
                                </Text>

                                <Text style={styles.stateText}>
                                    Continue with a general booking for
                                    this category.
                                </Text>

                                <Pressable
                                    style={styles.retryButton}
                                    onPress={onContinue}
                                    accessibilityRole="button"
                                >
                                    <Text style={styles.retryText}>
                                        Continue to booking
                                    </Text>
                                </Pressable>
                            </View>
                        ) : (
                            <View style={styles.grid}>
                                {loadState.tasks.map((task) => {
                                    const localImage =
                                        getServiceImage(task.name) ??
                                        getServiceImage(category.name);

                                    return (
                                        <Pressable
                                            key={task.id}
                                            style={({ pressed }) => [
                                                styles.taskCard,
                                                pressed && styles.taskCardPressed,
                                            ]}
                                            onPress={() => onSelectTask(task)}
                                            accessibilityRole="button"
                                            accessibilityLabel={task.name}
                                        >
                                            <View style={styles.imageContainer}>
                                                <CatalogServiceImage
                                                    imageUrl={task.imageUrl}
                                                    style={styles.taskImage}
                                                    fallback={
                                                        localImage ? (
                                                            <Image
                                                                source={localImage}
                                                                style={styles.taskImage}
                                                                resizeMode="contain"
                                                                accessible={false}
                                                            />
                                                        ) : (
                                                            <Ionicons
                                                                name="briefcase-outline"
                                                                size={40}
                                                                color="#6D4DB3"
                                                            />
                                                        )
                                                    }
                                                />
                                            </View>

                                            <Text style={styles.taskName}>
                                                {task.name}
                                            </Text>
                                        </Pressable>
                                    );
                                })}
                            </View>
                        )}
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}