import type { Timestamp } from "firebase/firestore";

export type Author = {
  id: string;
  name: string;
  bio: string;
  title: string;
  imageUrl: string;
  imageHint: string;
  heroImageUrl: string;
  heroImageHint: string;
};

export type Content = {
  id: string;
  title: string;
  authorId: string;
  imageUrl: string;
  imageHint: string;
  rating?: number;
  ratingCount?: number;
  isPremium: boolean;
  type: 'book' | 'video' | 'audio' | 'article';
  content?: string; 
  pdfUrl?: string;
  videoUrl?: string;
  audioUrl?: string;
  duration?: string; 
};

export type Book = Content & { type: 'book'; pages: number; };
export type Video = Content & { type: 'video' };
export type Audio = Content & { type: 'audio' };
export type Article = Content & { type: 'article'; readTime: number; };

export type SubscriptionTier = {
    id: string;
    name: string;
    price: string;
    priceSuffix: string;
    features: string[];
    isPopular: boolean;
};

export type User = {
    id: string; // Corresponds to Firebase Auth UID
    name: string;
    email: string;
    avatarUrl: string;
    imageHint: string;
    subscription: 'free' | 'premium';
    registeredDate: Timestamp | Date | string;
    isAdmin?: boolean;
};

export type AppConfig = {
    heroAuthorIds: string[];
    featuredContentIds: string[];
}
