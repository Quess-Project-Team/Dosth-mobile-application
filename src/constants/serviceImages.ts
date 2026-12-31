import type { ImageSourcePropType } from 'react-native';

const SERVICE_IMAGES = {
    cleaning: require('../../assets/services/cleaning.webp'),
    handyman: require('../../assets/services/handyman.webp'),
    errands: require('../../assets/services/errands.webp'),
    emergency: require('../../assets/services/emergency-help.webp'),
};

export const INSTANT_HELP_IMAGES: readonly ImageSourcePropType[] = [
    SERVICE_IMAGES.emergency,
];

export const getServiceImage = (
    categoryName: string
): ImageSourcePropType | undefined => {
    const name = categoryName.trim().toLowerCase();

    if (name.includes('emerg')) {
        return SERVICE_IMAGES.emergency;
    }

    if (name.includes('clean')) {
        return SERVICE_IMAGES.cleaning;
    }

    if (
        name.includes('handy') ||
        name.includes('repair') ||
        name.includes('carpent')
    ) {
        return SERVICE_IMAGES.handyman;
    }

    if (name.includes('errand')) {
        return SERVICE_IMAGES.errands;
    }

    return undefined;
};