'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Author, Content, SubscriptionTier, User, Book, Video, Audio, Article } from '@/lib/types';
import { 
    authors as initialAuthors,
    users as initialUsers,
    getAllContent as getInitialAllContent,
    subscriptionTiers as initialSubscriptionTiers,
} from '@/lib/data';
import { useToast } from '@/hooks/use-toast';

const APP_DATA_KEY = 'taraqqiyot-sari-data';

type ManagedData = {
    authors: Author[];
    allContent: Content[];
    subscriptionTiers: SubscriptionTier[];
    heroAuthorIds: string[];
    featuredContentIds: string[];
    users: User[];
};

type DataContextType = {
    authors: Author[];
    allContent: Content[];
    subscriptionTiers: SubscriptionTier[];
    heroAuthorIds: string[];
    featuredContentIds: string[];
    users: User[];
    isClient: boolean;
    addAuthor: (author: Omit<Author, 'id'>) => void;
    updateAuthor: (author: Author) => void;
    deleteAuthor: (authorId: string) => void;
    addContent: (content: Omit<Content, 'id' | 'rating'>) => void;
    updateContent: (content: Content) => void;
    deleteContent: (contentId: string) => void;
    setHeroAuthorIds: (ids: string[]) => void;
    setFeaturedContentIds: (ids: string[]) => void;
    getAuthorById: (id: string | undefined) => Author | undefined;
    getContentById: (id: string) => Content | undefined;
};

const DataContext = createContext<DataContextType | undefined>(undefined);

const getInitialData = (): ManagedData => {
    const allContent = getInitialAllContent();
    return {
        authors: initialAuthors,
        allContent: allContent,
        subscriptionTiers: initialSubscriptionTiers,
        heroAuthorIds: initialAuthors.map(a => a.id),
        featuredContentIds: allContent.slice(0, 4).map(c => c.id),
        users: initialUsers,
    };
};

// This function will provide an empty state for the server and initial client render.
const getEmptyData = (): ManagedData => ({
    authors: [],
    allContent: [],
    subscriptionTiers: [],
    heroAuthorIds: [],
    featuredContentIds: [],
    users: [],
});


export function DataProvider({ children }: { children: ReactNode }) {
    // Initialize with empty data to ensure server and client render the same thing initially.
    const [data, setData] = useState<ManagedData>(getEmptyData());
    const [isClient, setIsClient] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        // Now that we're on the client, we can load the actual data.
        try {
            const storedData = localStorage.getItem(APP_DATA_KEY);
            if (storedData) {
                setData(JSON.parse(storedData));
            } else {
                const initialData = getInitialData();
                setData(initialData);
                localStorage.setItem(APP_DATA_KEY, JSON.stringify(initialData));
            }
        } catch (error) {
            console.error("Failed to read from localStorage", error);
            setData(getInitialData());
        }
        setIsClient(true);
    }, []);

    const updateAndStoreData = useCallback((newData: Partial<ManagedData> | ((d: ManagedData) => ManagedData)) => {
        setData(prevData => {
            const updatedData = typeof newData === 'function' ? newData(prevData) : { ...prevData, ...newData };
            try {
                // Only write to localStorage on the client
                if (typeof window !== 'undefined') {
                    localStorage.setItem(APP_DATA_KEY, JSON.stringify(updatedData));
                }
            } catch (error) {
                console.error("Failed to write to localStorage", error);
            }
            return updatedData;
        });
    }, []);

    const addAuthor = useCallback((authorData: Omit<Author, 'id'>) => {
        const newAuthor: Author = {
            id: `author-${Date.now()}`,
            ...authorData,
        };
        updateAndStoreData(prev => ({ ...prev, authors: [newAuthor, ...prev.authors] }));
        toast({ title: "Author added successfully" });
    }, [updateAndStoreData, toast]);

    const updateAuthor = useCallback((updatedAuthor: Author) => {
        updateAndStoreData(prev => ({
            ...prev,
            authors: prev.authors.map(author =>
                author.id === updatedAuthor.id ? updatedAuthor : author
            )
        }));
        toast({ title: "Author updated successfully" });
    }, [updateAndStoreData, toast]);

    const deleteAuthor = useCallback((authorId: string) => {
        updateAndStoreData(prev => ({ ...prev, authors: prev.authors.filter(author => author.id !== authorId) }));
        toast({ title: "Author deleted successfully", variant: 'destructive' });
    }, [updateAndStoreData, toast]);

    const addContent = useCallback((contentData: Omit<Content, 'id' | 'rating'>) => {
        const newContent = {
            id: `${contentData.type}-${Date.now()}`,
            rating: 4.5,
            ...contentData,
        } as Content;

        updateAndStoreData(prev => ({ ...prev, allContent: [newContent, ...prev.allContent] }));
        toast({ title: "Content added successfully" });
    }, [updateAndStoreData, toast]);

    const updateContent = useCallback((updatedContent: Content) => {
        updateAndStoreData(prev => ({
            ...prev,
            allContent: prev.allContent.map(content =>
                content.id === updatedContent.id ? updatedContent : content
            )
        }));
        toast({ title: "Content updated successfully" });
    }, [updateAndStoreData, toast]);

    const deleteContent = useCallback((contentId: string) => {
        updateAndStoreData(prev => ({ ...prev, allContent: prev.allContent.filter(content => content.id !== contentId) }));
        toast({ title: "Content deleted successfully", variant: 'destructive' });
    }, [updateAndStoreData, toast]);


    const setHeroAuthorIds = useCallback((ids: string[]) => {
        updateAndStoreData({ heroAuthorIds: ids });
        toast({ title: "Hero authors updated!" });
    }, [updateAndStoreData, toast]);

    const setFeaturedContentIds = useCallback((ids: string[]) => {
        updateAndStoreData({ featuredContentIds: ids });
        toast({ title: "Featured content updated!" });
    }, [updateAndStoreData, toast]);

    const getAuthorById = useCallback((id: string | undefined) => {
        if (!id) return undefined;
        return data.authors.find(a => a.id === id);
    }, [data.authors]);

    const getContentById = useCallback((id: string) => {
        return data.allContent.find(c => c.id === id);
    }, [data.allContent]);


    const value: DataContextType = {
        ...data,
        isClient,
        addAuthor,
        updateAuthor,
        deleteAuthor,
        addContent,
        updateContent,
        deleteContent,
        setHeroAuthorIds,
        setFeaturedContentIds,
        getAuthorById,
        getContentById,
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
