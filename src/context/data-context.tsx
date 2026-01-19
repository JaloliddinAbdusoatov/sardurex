'use client';

import React, { createContext, useContext, useState, ReactNode, useCallback, useMemo, useEffect } from 'react';
import { Author, Content, SubscriptionTier, User, AppConfig } from '@/lib/types';
import { subscriptionTiers as initialSubscriptionTiers } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { useCollection, useDoc, useFirebase, useMemoFirebase } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useAuth } from './auth-context';

type DataContextType = {
    authors: Author[];
    allContent: Content[];
    subscriptionTiers: SubscriptionTier[];
    users: User[];
    appConfig: AppConfig | null;
    isClient: boolean; // Retained for components that need client-side logic
    isLoading: boolean;
    addAuthor: (author: Omit<Author, 'id'>) => void;
    updateAuthor: (author: Author) => void;
    deleteAuthor: (authorId: string) => void;
    addContent: (content: Omit<Content, 'id' | 'rating' | 'ratingCount'>) => void;
    updateContent: (content: Content) => void;
    deleteContent: (contentId: string) => void;
    updateAppConfig: (config: AppConfig) => void;
    getAuthorById: (id: string | undefined) => Author | undefined;
    getContentById: (id: string) => Content | undefined;
    updateUser: (user: User) => void;
};

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
    const [isClient, setIsClient] = useState(false);
    const { toast } = useToast();
    const { firestore } = useFirebase();
    const { isAdmin } = useAuth();

    useEffect(() => {
        setIsClient(true);
    }, []);

    // Fetching data from Firestore
    const authorsQuery = useMemoFirebase(() => firestore ? collection(firestore, 'authors') : null, [firestore]);
    const { data: authors, isLoading: authorsLoading } = useCollection<Author>(authorsQuery);

    const booksQuery = useMemoFirebase(() => firestore ? collection(firestore, 'books') : null, [firestore]);
    const { data: books, isLoading: booksLoading } = useCollection<Content>(booksQuery);

    const articlesQuery = useMemoFirebase(() => firestore ? collection(firestore, 'articles') : null, [firestore]);
    const { data: articles, isLoading: articlesLoading } = useCollection<Content>(articlesQuery);

    const videosQuery = useMemoFirebase(() => firestore ? collection(firestore, 'videos') : null, [firestore]);
    const { data: videos, isLoading: videosLoading } = useCollection<Content>(videosQuery);

    const audiosQuery = useMemoFirebase(() => firestore ? collection(firestore, 'audios') : null, [firestore]);
    const { data: audios, isLoading: audiosLoading } = useCollection<Content>(audiosQuery);

    const usersQuery = useMemoFirebase(() => (firestore && isAdmin) ? collection(firestore, 'users') : null, [firestore, isAdmin]);
    const { data: users, isLoading: usersLoading } = useCollection<User>(usersQuery);
    
    const configDocRef = useMemoFirebase(() => firestore ? doc(firestore, 'config', 'homepage') : null, [firestore]);
    const { data: appConfig, isLoading: configLoading } = useDoc<AppConfig>(configDocRef);

    const allContent = useMemo(() => {
        return [
            ...(books || []),
            ...(articles || []),
            ...(videos || []),
            ...(audios || [])
        ];
    }, [books, articles, videos, audios]);

    const isLoading = authorsLoading || booksLoading || articlesLoading || videosLoading || audiosLoading || usersLoading || configLoading;

    const addAuthor = useCallback((authorData: Omit<Author, 'id'>) => {
        if (!firestore) return;
        addDocumentNonBlocking(collection(firestore, 'authors'), authorData);
        toast({ title: "Author added successfully" });
    }, [firestore, toast]);

    const updateAuthor = useCallback((updatedAuthor: Author) => {
        if (!firestore) return;
        const authorRef = doc(firestore, 'authors', updatedAuthor.id);
        setDocumentNonBlocking(authorRef, updatedAuthor, { merge: true });
        toast({ title: "Author updated successfully" });
    }, [firestore, toast]);

    const deleteAuthor = useCallback((authorId: string) => {
        if (!firestore) return;
        const authorRef = doc(firestore, 'authors', authorId);
        deleteDocumentNonBlocking(authorRef);
        toast({ title: "Author deleted successfully", variant: 'destructive' });
    }, [firestore, toast]);
    
    const addContent = useCallback((contentData: Omit<Content, 'id' | 'rating' | 'ratingCount'>) => {
        if (!firestore) return;
        const collectionName = `${contentData.type}s`;
        const newContent = {
            ...contentData,
            rating: 0,
            ratingCount: 0,
        };
        addDocumentNonBlocking(collection(firestore, collectionName), newContent);
        toast({ title: "Content added successfully" });
    }, [firestore, toast]);

    const updateContent = useCallback((updatedContent: Content) => {
        if (!firestore) return;
        const collectionName = `${updatedContent.type}s`;
        const contentRef = doc(firestore, collectionName, updatedContent.id);
        setDocumentNonBlocking(contentRef, updatedContent, { merge: true });
        toast({ title: "Content updated successfully" });
    }, [firestore, toast]);

    const deleteContentFromDb = useCallback((contentId: string, type: string) => {
        if (!firestore) return;
        const collectionName = `${type}s`;
        const contentRef = doc(firestore, collectionName, contentId);
        deleteDocumentNonBlocking(contentRef);
        toast({ title: "Content deleted successfully", variant: 'destructive' });
    }, [firestore, toast]);

    const updateAppConfig = useCallback((config: AppConfig) => {
        if (!firestore) return;
        const configRef = doc(firestore, 'config', 'homepage');
        setDocumentNonBlocking(configRef, config, { merge: true });
        toast({ title: "Homepage settings updated!" });
    }, [firestore, toast]);

    const getAuthorById = useCallback((id: string | undefined) => {
        if (!id) return undefined;
        return (authors || []).find(a => a.id === id);
    }, [authors]);

    const getContentById = useCallback((id: string) => {
        return allContent.find(c => c.id === id);
    }, [allContent]);

    const updateUser = useCallback((updatedUser: User) => {
        if (!firestore) return;
        const userRef = doc(firestore, 'users', updatedUser.id);
        setDocumentNonBlocking(userRef, updatedUser, { merge: true });
        toast({ title: "Profile updated successfully" });
    }, [firestore, toast]);


    const value: DataContextType = {
        authors: authors || [],
        allContent,
        subscriptionTiers: initialSubscriptionTiers,
        users: users || [],
        appConfig: appConfig || null,
        isClient,
        isLoading,
        addAuthor,
        updateAuthor,
        deleteAuthor,
        addContent,
        updateContent: (c) => updateContent(c),
        deleteContent: (id) => {
            const content = allContent.find(c => c.id === id);
            if(content) deleteContentFromDb(id, content.type)
        },
        updateAppConfig,
        getAuthorById,
        getContentById,
        updateUser,
    };
    
    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    );
}

export function useData() {
    const context = useContext(DataContext);
    if (context === undefined) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
}
