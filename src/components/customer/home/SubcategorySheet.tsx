import LazyImage from '../../../components/common/LazyImage';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    
    Modal,
    Pressable,
    ScrollView,
    Text,
    View,
} from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { styles } from '../../../styles/customer/subcategorySheet.styles';
import { customerCatalogService } from '../../../services/customerCatalogService';
import { getActiveCategoryTasks } from '../../../utils/catalogOrdering';
import { parseApiError } from '../../../utils/apiError';
import { getServiceImage } from '../../../constants/serviceImages';

import type {
    CategoryTask,
    ServiceCategory,
} from '../../../types/customer';

import CatalogServiceImage from './CatalogServiceImage';
import AppDialogHost from '../../common/AppDialogHost';

const CATEGORY_PHOTO_CLEANING = require('../../../../assets/services/service-cleaning.webp');
const CATEGORY_PHOTO_HANDYMAN = require('../../../../assets/services/service-handyman.webp');
const CATEGORY_PHOTO_ERRANDS = require('../../../../assets/services/service-errands.webp');
const CATEGORY_PHOTO_INSTANT = require('../../../../assets/services/service-instant-help.webp');
const CATEGORY_PHOTO_AC = require('../../../../assets/services/service-ac-appliance.webp');

function getCategoryPhotoFallback(name: string) {
    const lower = name.toLowerCase();
    if (lower.includes('clean')) return CATEGORY_PHOTO_CLEANING;
    if (lower.includes('handy') || lower.includes('repair') || lower.includes('maint')) {
        return CATEGORY_PHOTO_HANDYMAN;
    }
    if (lower.includes('errand')) return CATEGORY_PHOTO_ERRANDS;
    if (lower.includes('instant') || lower.includes('emerg') || lower.includes('help')) {
        return CATEGORY_PHOTO_INSTANT;
    }
    if (lower.includes('ac') || lower.includes('appliance')) {
        return CATEGORY_PHOTO_AC;
    }
    return CATEGORY_PHOTO_HANDYMAN;
}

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
        ? 'Instant Help by MyDosth'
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

                const activeTasks = getActiveCategoryTasks(
                    response,
                    categoryId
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
                            style={[
                                styles.closeButton,
                                {
                                    width: 34,
                                    height: 34,
                                    borderRadius: 17,
                                    backgroundColor: '#F1F2F6',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                },
                            ]}
                            onPress={onClose}
                            accessibilityRole="button"
                            accessibilityLabel="Close service selection"
                        >
                            <Ionicons
                                name="close"
                                size={20}
                                color="#151629"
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
                                    color="#151629"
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
                                    color="#151629"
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
                                    color="#151629"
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
                            <View style={{ gap: 10 }}>
                                {loadState.tasks.map((task) => {
                                    const localImage =
                                        getServiceImage(task.name) ??
                                        getCategoryPhotoFallback(category.name);

                                    return (
                                        <Pressable
                                            key={task.id}
                                            style={({ pressed }) => [
                                                {
                                                    flexDirection: 'row',
                                                    alignItems: 'center',
                                                    gap: 12,
                                                    backgroundColor: '#FFFFFF',
                                                    borderWidth: 1,
                                                    borderColor: '#E2E4EC',
                                                    borderRadius: 14,
                                                    padding: 10,
                                                },
                                                pressed && styles.taskCardPressed,
                                            ]}
                                            onPress={() => onSelectTask(task)}
                                            accessibilityRole="button"
                                            accessibilityLabel={task.name}
                                        >
                                            <View
                                                style={{
                                                    width: 110,
                                                    height: 90,
                                                    borderRadius: 10,
                                                    overflow: 'hidden',
                                                    backgroundColor: '#F1F2F6',
                                                }}
                                            >
                                                <CatalogServiceImage
                                                    imageUrl={task.imageUrl ?? category.imageUrl}
                                                    style={{ width: '100%', height: '100%' }}
                                                    fallback={
                                                        <LazyImage
                                                            source={localImage}
                                                            style={{ width: '100%', height: '100%' }}
                                                            resizeMode="cover"
                                                            accessible={false}
                                                        />
                                                    }
                                                />
                                            </View>

                                            <View style={{ flex: 1, gap: 4 }}>
                                                <Text
                                                    style={{
                                                        fontSize: 15,
                                                        fontWeight: '700',
                                                        color: '#151629',
                                                    }}
                                                    numberOfLines={2}
                                                >
                                                    {task.name}
                                                </Text>
                                                {task.description ? (
                                                    <Text
                                                        style={{
                                                            fontSize: 12,
                                                            color: '#5F667A',
                                                            lineHeight: 16,
                                                        }}
                                                        numberOfLines={2}
                                                    >
                                                        {task.description}
                                                    </Text>
                                                ) : null}
                                            </View>

                                            <Ionicons
                                                name="chevron-forward"
                                                size={18}
                                                color="#151629"
                                            />
                                        </Pressable>
                                    );
                                })}
                            </View>
                        )}
                    </ScrollView>
                </View>
            </View>
          <AppDialogHost />
        </Modal>
    );
}