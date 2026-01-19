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
import { Author } from "@/lib/types";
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

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useData } from "@/context/data-context";
import { Skeleton } from "@/components/ui/skeleton";

const authorSchema = z.object({
    name: z.string().min(1, "Name is required"),
    title: z.string().min(1, "Title is required"),
    bio: z.string().min(1, "Bio is required"),
    imageHint: z.string().optional(),
    heroImageHint: z.string().optional(),
});

type AuthorFormData = z.infer<typeof authorSchema>;

export default function AdminAuthorsPage() {
    const { authors, addAuthor, updateAuthor, deleteAuthor, isLoading } = useData();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [authorToDelete, setAuthorToDelete] = useState<Author | null>(null);
    
    const authorImageInputRef = useRef<HTMLInputElement>(null);
    const heroImageInputRef = useRef<HTMLInputElement>(null);
    const [authorImagePreview, setAuthorImagePreview] = useState<string | null>(null);
    const [heroImagePreview, setHeroImagePreview] = useState<string | null>(null);

    const fileToDataUri = (file: File) => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

    const form = useForm<AuthorFormData>({
        resolver: zodResolver(authorSchema),
        defaultValues: {
            name: "",
            title: "",
            bio: "",
            imageHint: "",
            heroImageHint: "",
        }
    });

    if (isLoading) {
        return (
            <div className="flex flex-col gap-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold font-headline">Manage Authors</h1>
                    <Button size="sm">
                        <PlusCircle className="mr-2" />
                        Add New Author
                    </Button>
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[80px]">Image</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(3)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-10 w-10 rounded-full" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-64" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        );
    }

    const handleOpenForm = (author: Author | null) => {
        setEditingAuthor(author);
        if (author) {
            form.reset({
                name: author.name,
                title: author.title,
                bio: author.bio,
                imageHint: author.imageHint || '',
                heroImageHint: author.heroImageHint || '',
            });
            setAuthorImagePreview(author.imageUrl);
            setHeroImagePreview(author.heroImageUrl);
        } else {
            form.reset({
                name: "",
                title: "",
                bio: "",
                imageHint: "portrait",
                heroImageHint: "landscape",
            });
            setAuthorImagePreview(null);
            setHeroImagePreview(null);
            if(authorImageInputRef.current) authorImageInputRef.current.value = "";
            if(heroImageInputRef.current) heroImageInputRef.current.value = "";
        }
        setIsFormOpen(true);
    };

    const handleOpenDeleteDialog = (author: Author) => {
        setAuthorToDelete(author);
        setIsDeleteDialogOpen(true);
    };

    const onSubmit = async (data: AuthorFormData) => {
        const authorImageFile = authorImageInputRef.current?.files?.[0];
        const heroImageFile = heroImageInputRef.current?.files?.[0];

        let imageUrl = editingAuthor?.imageUrl || "https://picsum.photos/seed/newauthor/400/400";
        if (authorImageFile) {
            imageUrl = await fileToDataUri(authorImageFile);
        }

        let heroImageUrl = editingAuthor?.heroImageUrl || "https://picsum.photos/seed/newhero/1920/1080";
        if (heroImageFile) {
            heroImageUrl = await fileToDataUri(heroImageFile);
        }

        if (editingAuthor) {
            updateAuthor({ ...editingAuthor, ...data, imageUrl, heroImageUrl });
        } else {
            addAuthor({ ...data, imageUrl, heroImageUrl });
        }
        setIsFormOpen(false);
        setEditingAuthor(null);
    };
    
    const handleDeleteAuthor = () => {
        if (authorToDelete) {
            deleteAuthor(authorToDelete.id);
            setIsDeleteDialogOpen(false);
            setAuthorToDelete(null);
        }
    };


    return (
        <>
            <div className="flex flex-col gap-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold font-headline">Manage Authors</h1>
                    <Button size="sm" onClick={() => handleOpenForm(null)}>
                        <PlusCircle className="mr-2" />
                        Add New Author
                    </Button>
                </div>

                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[80px]">Image</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {authors.map(author => (
                            <TableRow key={author.id}>
                                <TableCell>
                                    <Image src={author.imageUrl} alt={author.name} width={40} height={40} className="rounded-full" data-ai-hint={author.imageHint} />
                                </TableCell>
                                <TableCell className="font-medium">{author.name}</TableCell>
                                <TableCell>{author.title}</TableCell>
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
                                            <DropdownMenuItem onClick={() => handleOpenForm(author)}>
                                                Edit
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                className="text-destructive focus:text-destructive"
                                                onClick={() => handleOpenDeleteDialog(author)}
                                            >
                                                Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogContent className="sm:max-w-[625px] max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{editingAuthor ? "Edit Author" : "Add New Author"}</DialogTitle>
                        <DialogDescription>
                           {editingAuthor ? "Make changes to the author's profile." : "Add a new author to your platform."} 
                        </DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g. Kamil Haydar" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="title"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Title</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g. Mindfulness & Modern Stoicism" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="bio"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Bio</FormLabel>
                                        <FormControl>
                                            <Textarea placeholder="A short biography of the author." {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormItem>
                                    <FormLabel>Author Image</FormLabel>
                                    <FormControl>
                                        <Input type="file" accept="image/*" ref={authorImageInputRef} onChange={async (e) => {
                                            if (e.target.files && e.target.files[0]) {
                                                setAuthorImagePreview(await fileToDataUri(e.target.files[0]));
                                            }
                                        }} />
                                    </FormControl>
                                    <FormMessage />
                                    {authorImagePreview && <Image src={authorImagePreview} alt="Author preview" width={80} height={80} className="rounded-full object-cover mt-2" />}
                                </FormItem>
                                <FormField
                                    control={form.control}
                                    name="imageHint"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Image Hint</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. man portrait" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <FormItem>
                                    <FormLabel>Hero Image</FormLabel>
                                    <FormControl>
                                        <Input type="file" accept="image/*" ref={heroImageInputRef} onChange={async (e) => {
                                            if (e.target.files && e.target.files[0]) {
                                                setHeroImagePreview(await fileToDataUri(e.target.files[0]));
                                            }
                                        }} />
                                    </FormControl>
                                    <FormMessage />
                                    {heroImagePreview && <Image src={heroImagePreview} alt="Hero preview" width={160} height={90} className="rounded-sm object-cover aspect-video mt-2" />}
                                </FormItem>
                                <FormField
                                    control={form.control}
                                    name="heroImageHint"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Hero Image Hint</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. library study" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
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
                            This action cannot be undone. This will permanently delete the author
                            from the list.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteAuthor} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
