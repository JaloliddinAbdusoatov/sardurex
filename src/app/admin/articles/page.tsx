'use client';
import { Button } from "@/components/ui/button";
import { PlusCircle, MoreHorizontal } from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge";
import { Article } from "@/lib/types";
import { useData } from "@/context/data-context";
import Image from "next/image";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

const articleSchema = z.object({
    title: z.string().min(1, "Title is required"),
    authorId: z.string().min(1, "Author is required"),
    isPremium: z.boolean().default(false),
    readTime: z.coerce.number().min(1, "Read time must be a positive number"),
    content: z.string().min(10, "Content is required"),
});

type ArticleFormData = z.infer<typeof articleSchema>;


export default function AdminArticlesPage() {
    const { allContent, getAuthorById, authors, addContent, updateContent, deleteContent, isClient } = useData();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingArticle, setEditingArticle] = useState<Article | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [articleToDelete, setArticleToDelete] = useState<Article | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    const pdfFileInputRef = useRef<HTMLInputElement>(null);
    const videoFileInputRef = useRef<HTMLInputElement>(null);
    const audioFileInputRef = useRef<HTMLInputElement>(null);
    const [pdfFileName, setPdfFileName] = useState<string | null>(null);
    const [videoFileName, setVideoFileName] = useState<string | null>(null);
    const [audioFileName, setAudioFileName] = useState<string | null>(null);

    const fileToDataUri = (file: File) => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

    const form = useForm<ArticleFormData>({
        resolver: zodResolver(articleSchema),
        defaultValues: {
            title: "",
            authorId: "",
            isPremium: false,
            readTime: 5,
            content: "",
        }
    });

    if (!isClient) {
        return (
           <div className="flex flex-col gap-8">
               <div className="flex items-center justify-between">
                   <h1 className="text-3xl font-bold font-headline">Manage Articles</h1>
                   <Button size="sm">
                       <PlusCircle className="mr-2" />
                       Add New Article
                   </Button>
               </div>
               <Table>
                   <TableHeader>
                       <TableRow>
                           <TableHead className="w-[80px]">Image</TableHead>
                           <TableHead>Title</TableHead>
                           <TableHead>Author</TableHead>
                           <TableHead>Status</TableHead>
                           <TableHead>Read Time</TableHead>
                           <TableHead className="text-right">Actions</TableHead>
                       </TableRow>
                   </TableHeader>
                   <TableBody>
                       {[...Array(5)].map((_, i) => (
                           <TableRow key={i}>
                               <TableCell><Skeleton className="h-[34px] w-[60px] rounded-sm" /></TableCell>
                               <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                               <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                               <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                               <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                               <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                           </TableRow>
                       ))}
                   </TableBody>
               </Table>
           </div>
       );
   }

    const articles = allContent.filter(c => c.type === 'article') as Article[];

    const handleOpenForm = (article: Article | null) => {
        setEditingArticle(article);
        if (article) {
            form.reset({
                title: article.title,
                authorId: article.authorId,
                isPremium: article.isPremium,
                readTime: article.readTime,
                content: article.content,
            });
            setPreviewImage(article.imageUrl);
            setPdfFileName(article.pdfUrl ? 'Existing PDF' : null);
            setVideoFileName(article.videoUrl ? 'Existing Video' : null);
            setAudioFileName(article.audioUrl ? 'Existing Audio' : null);
        } else {
            form.reset({
                title: "",
                authorId: "",
                isPremium: false,
                readTime: 5,
                content: "",
            });
            setPreviewImage(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
            setPdfFileName(null);
            if (pdfFileInputRef.current) {
                pdfFileInputRef.current.value = "";
            }
            setVideoFileName(null);
            if (videoFileInputRef.current) {
                videoFileInputRef.current.value = "";
            }
            setAudioFileName(null);
            if (audioFileInputRef.current) {
                audioFileInputRef.current.value = "";
            }
        }
        setIsFormOpen(true);
    };

    const handleOpenDeleteDialog = (article: Article) => {
        setArticleToDelete(article);
        setIsDeleteDialogOpen(true);
    };

    const onSubmit = async (data: ArticleFormData) => {
        const file = fileInputRef.current?.files?.[0];
        let imageUrl = editingArticle?.imageUrl || "https://picsum.photos/seed/newarticle/400/225";
        
        if (file) {
            imageUrl = await fileToDataUri(file);
        }

        const pdfFile = pdfFileInputRef.current?.files?.[0];
        let pdfUrl = (editingArticle as Article | null)?.pdfUrl || "";
        if (pdfFile) {
            pdfUrl = await fileToDataUri(pdfFile);
        }

        const videoFile = videoFileInputRef.current?.files?.[0];
        let videoUrl = (editingArticle as Article | null)?.videoUrl || "";
        if (videoFile) {
            videoUrl = await fileToDataUri(videoFile);
        }

        const audioFile = audioFileInputRef.current?.files?.[0];
        let audioUrl = (editingArticle as Article | null)?.audioUrl || "";
        if (audioFile) {
            audioUrl = await fileToDataUri(audioFile);
        }

        if (editingArticle) {
            updateContent({ 
                ...editingArticle, 
                ...data,
                imageUrl: imageUrl,
                imageHint: "desk flatlay",
                pdfUrl,
                videoUrl,
                audioUrl,
            });
        } else {
            addContent({ 
                ...data,
                type: 'article',
                imageUrl: imageUrl,
                imageHint: "desk flatlay",
                pdfUrl,
                videoUrl,
                audioUrl,
            });
        }
        setIsFormOpen(false);
        setEditingArticle(null);
    };
    
    const handleDeleteArticle = () => {
        if (articleToDelete) {
            deleteContent(articleToDelete.id);
            setIsDeleteDialogOpen(false);
            setArticleToDelete(null);
        }
    };

    return (
        <>
            <div className="flex flex-col gap-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold font-headline">Manage Articles</h1>
                    <Button size="sm" onClick={() => handleOpenForm(null)}>
                        <PlusCircle className="mr-2" />
                        Add New Article
                    </Button>
                </div>

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[80px]">Image</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>Author</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Read Time</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {articles.map(content => {
                            const author = getAuthorById(content.authorId);
                            return (
                                <TableRow key={content.id}>
                                    <TableCell>
                                        <Image src={content.imageUrl} alt={content.title} width={60} height={34} className="rounded-sm object-cover aspect-video" data-ai-hint={content.imageHint}/>
                                    </TableCell>
                                    <TableCell className="font-medium">{content.title}</TableCell>
                                    <TableCell>{author?.name || 'Unknown'}</TableCell>
                                    <TableCell>
                                        <Badge variant={content.isPremium ? 'default' : 'secondary'}>
                                            {content.isPremium ? 'Premium' : 'Free'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{content.readTime} min read</TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                    <span className="sr-only">Open menu</span>
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuItem onClick={() => handleOpenForm(content)}>
                                                    Edit
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    className="text-destructive focus:text-destructive"
                                                    onClick={() => handleOpenDeleteDialog(content)}
                                                >
                                                    Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            )
                        })}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogContent className="sm:max-w-[625px] max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{editingArticle ? "Edit Article" : "Add New Article"}</DialogTitle>
                        <DialogDescription>
                           {editingArticle ? "Make changes to the article's details." : "Add a new article to your platform."} 
                        </DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                             <FormField
                                control={form.control}
                                name="title"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Title</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g. 5 Stoic Practices for a Better Life" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="authorId"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Author</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select an author" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {authors.map(author => (
                                                    <SelectItem key={author.id} value={author.id}>
                                                        {author.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name="content"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Article Content</FormLabel>
                                        <FormControl>
                                            <Textarea placeholder="The full content of the article..." {...field} className="min-h-[150px]" value={field.value || ''} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="readTime"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Read Time (minutes)</FormLabel>
                                            <FormControl>
                                                <Input type="number" placeholder="e.g. 8" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormItem className="flex flex-col">
                                    <FormLabel>Article Cover Image</FormLabel>
                                    <FormControl>
                                         <Input type="file" accept="image/*" ref={fileInputRef} onChange={async (e) => {
                                            if (e.target.files && e.target.files[0]) {
                                                const file = e.target.files[0];
                                                setPreviewImage(await fileToDataUri(file));
                                            }
                                         }} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            </div>
                            {previewImage && <Image src={previewImage} alt="Cover preview" width={160} height={90} className="rounded-sm object-cover aspect-video" />}
                            
                            <div className="space-y-4 pt-4">
                                <FormItem>
                                    <FormLabel>PDF File (Optional)</FormLabel>
                                    <FormControl>
                                        <Input type="file" accept="application/pdf" ref={pdfFileInputRef} onChange={(e) => {
                                            setPdfFileName(e.target.files?.[0]?.name || null);
                                        }} />
                                    </FormControl>
                                    {pdfFileName && <p className="text-sm text-muted-foreground mt-2">Selected: {pdfFileName}</p>}
                                    <FormMessage />
                                </FormItem>
                                <FormItem>
                                    <FormLabel>Video File (Optional)</FormLabel>
                                    <FormControl>
                                        <Input type="file" accept="video/*" ref={videoFileInputRef} onChange={(e) => {
                                            setVideoFileName(e.target.files?.[0]?.name || null);
                                        }} />
                                    </FormControl>
                                    {videoFileName && <p className="text-sm text-muted-foreground mt-2">Selected: {videoFileName}</p>}
                                    <FormMessage />
                                </FormItem>
                                <FormItem>
                                    <FormLabel>Audio File (Optional)</FormLabel>
                                    <FormControl>
                                        <Input type="file" accept="audio/*" ref={audioFileInputRef} onChange={(e) => {
                                            setAudioFileName(e.target.files?.[0]?.name || null);
                                        }} />
                                    </FormControl>
                                    {audioFileName && <p className="text-sm text-muted-foreground mt-2">Selected: {audioFileName}</p>}
                                    <FormMessage />
                                </FormItem>
                            </div>

                             <FormField
                                control={form.control}
                                name="isPremium"
                                render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                        <div className="space-y-0.5">
                                            <FormLabel>Premium Content</FormLabel>
                                        </div>
                                        <FormControl>
                                            <Switch
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                            />
                                        </FormControl>
                                    </FormItem>
                                )}
                            />
                            <DialogFooter>
                                <Button type="submit">Save changes</Button>
                            </DialogFooter>
                        </form>
                    </Form>
                </DialogContent>
            </Dialog>

             <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the article from the list.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteArticle} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
