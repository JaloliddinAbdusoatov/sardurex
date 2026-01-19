import type { SubscriptionTier } from '@/lib/types';


export const subscriptionTiers: SubscriptionTier[] = [
    {
        id: 'tier-free',
        name: 'Free',
        price: '$0',
        priceSuffix: '',
        features: [
            'Access to free books, videos, and audios',
            'Read all articles',
            'Limited access',
        ],
        isPopular: false,
    },
    {
        id: 'tier-premium',
        name: 'Monthly',
        price: '$9.99',
        priceSuffix: '/month',
        features: [
            'Unlimited access to all content',
            'Unlock the AI-powered assistant',
            'Download content for offline access',
            'Priority support',
        ],
        isPopular: false,
    },
    {
        id: 'tier-premium-3-months',
        name: '3-Month Plan',
        price: '$27.99',
        priceSuffix: '/quarterly',
        features: [
            'Unlimited access to all content',
            'Unlock the AI-powered assistant',
            'Download content for offline access',
            'Priority support',
        ],
        isPopular: false,
    },
    {
        id: 'tier-premium-6-months',
        name: '6-Month Plan',
        price: '$53.99',
        priceSuffix: '/semi-annually',
        features: [
            'Unlimited access to all content',
            'Unlock the AI-powered assistant',
            'Download content for offline access',
            'Priority support',
            'Save 10%',
        ],
        isPopular: true,
    },
    {
        id: 'tier-premium-yearly',
        name: 'Yearly Plan',
        price: '$99.99',
        priceSuffix: '/annually',
        features: [
            'Unlimited access to all content',
            'Unlock the AI-powered assistant',
            'Download content for offline access',
            'Priority support',
            'Save over 15%',
        ],
        isPopular: false,
    }
];
