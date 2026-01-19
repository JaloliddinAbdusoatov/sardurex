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
import { useData } from "@/context/data-context";
import { Book } from "@/lib/types";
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
import { Skeleton } from "@/components/ui/skeleton";

const bookSchema = z.object({
    title: z.string().min(1, "Title is required"),
    authorId: z.string().min(1, "Author is required"),
    isPremium: z.boolean().default(false),
    pages: z.coerce.number().min(1, "Pages must be a positive number"),
});

type BookFormData = z.infer<typeof bookSchema>;

export default function AdminBooksPage() {
    const { allContent, getAuthorById, authors, addContent, updateContent, deleteContent, isLoading } = useData();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingBook, setEditingBook] = useState<Book | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const pdfFileInputRef = useRef<HTMLInputElement>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const [pdfFileName, setPdfFileName] = useState<string | null>(null);

    const fileToDataUri = (file: File) => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

    const form = useForm<BookFormData>({
        resolver: zodResolver(bookSchema),
        defaultValues: {
            title: "",
            authorId: "",
            isPremium: false,
            pages: 100,
        }
    });

    if (isLoading) {
        return (
            <div className="flex flex-col gap-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold font-headline">Manage Books</h1>
                    <Button size="sm">
                        <PlusCircle className="mr-2" />
                        Add New Book
                    </Button>
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[60px]">Cover</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>Author</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Rating</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(4)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-[60px] w-[40px] rounded-sm" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        );
    }

    const books = allContent.filter(c => c.type === 'book') as Book[];

    const handleOpenForm = (book: Book | null) => {
        setEditingBook(book);
        if (book) {
            form.reset({
                title: book.title,
                authorId: book.authorId,
                isPremium: book.isPremium,
                pages: book.pages,
            });
            setPreviewImage(book.imageUrl);
            setPdfFileName((book as any).pdfUrl ? 'Existing PDF' : null);
        } else {
            form.reset({
                title: "",
                authorId: "",
                isPremium: false,
                pages: 100,
            });
            setPreviewImage(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
            setPdfFileName(null);
            if (pdfFileInputRef.current) {
                pdfFileInputRef.current.value = "";
            }
        }
        setIsFormOpen(true);
    };

    const handleOpenDeleteDialog = (book: Book) => {
        setBookToDelete(book);
        setIsDeleteDialogOpen(true);
    };

    const onSubmit = async (data: BookFormData) => {
        const file = fileInputRef.current?.files?.[0];
        let imageUrl = editingBook?.imageUrl || "https://picsum.photos/seed/newbook/300/450";
        
        if (file) {
            imageUrl = await fileToDataUri(file);
        }

        const pdfFile = pdfFileInputRef.current?.files?.[0];
        let pdfUrl = (editingBook as any)?.pdfUrl || "";
        if (pdfFile) {
            pdfUrl = await fileToDataUri(pdfFile);
        }

        if (editingBook) {
            const updatedBook: any = { 
                ...editingBook, 
                ...data,
                imageUrl: imageUrl,
                imageHint: "book cover",
                pdfUrl: pdfUrl,
            };
            delete updatedBook.content;
            updateContent(updatedBook);
        } else {
            addContent({ 
                ...data,
                type: 'book',
                imageUrl: imageUrl,
                imageHint: "book cover",
                pdfUrl: pdfUrl,
            });
        }
        setIsFormOpen(false);
        setEditingBook(null);
    };
    
    const handleDeleteBook = () => {
        if (bookToDelete) {
            deleteContent(bookToDelete.id);
            setIsDeleteDialogOpen(false);
            setBookToDelete(null);
        }
    };


    return (
        <>
            <div className="flex flex-col gap-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold font-headline">Manage Books</h1>
                    <Button size="sm" onClick={() => handleOpenForm(null)}>
                        <PlusCircle className="mr-2" />
                        Add New Book
                    </Button>
                </div>
                
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[60px]">Cover</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>Author</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Rating</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {books.map(book => {
                            const author = getAuthorById(book.authorId);
                            return (
                                <TableRow key={book.id}>
                                    <TableCell>
                                        <Image src={book.imageUrl} alt={book.title} width={40} height={60} className="rounded-sm object-cover" data-ai-hint={book.imageHint}/>
                                    </TableCell>
                                    <TableCell className="font-medium">{book.title}</TableCell>
                                    <TableCell>{author?.name || 'Unknown'}</TableCell>
                                    <TableCell>
                                        <Badge variant={book.isPremium ? 'default' : 'secondary'}>
                                            {book.isPremium ? 'Premium' : 'Free'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{(book.rating || 0).toFixed(1)}</TableCell>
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
                                                <DropdownMenuItem onClick={() => handleOpenForm(book)}>
                                                    Edit
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    className="text-destructive focus:text-destructive"
                                                    onClick={() => handleOpenDeleteDialog(book)}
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
                        <DialogTitle>{editingBook ? "Edit Book" : "Add New Book"}</DialogTitle>
                        <DialogDescription>
                           {editingBook ? "Make changes to the book's details." : "Add a new book to your platform."} 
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
                                            <Input placeholder="e.g. The Daily Stoic" {...field} />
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
                             <FormItem>
                                <FormLabel>Book PDF File</FormLabel>
                                <FormControl>
                                    <Input type="file" accept="application/pdf" ref={pdfFileInputRef} onChange={(e) => {
                                        if (e.target.files && e.target.files[0]) {
                                            const file = e.target.files[0];
                                            setPdfFileName(file.name);
                                        } else {
                                            setPdfFileName(null);
                                        }
                                    }} />
                                </FormControl>
                                <FormMessage />
                                {pdfFileName && <p className="text-sm text-muted-foreground mt-2">Selected file: {pdfFileName}</p>}
                            </FormItem>
                             <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="pages"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Pages</FormLabel>
                                            <FormControl>
                                                <Input type="number" placeholder="e.g. 300" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormItem className="flex flex-col">
                                    <FormLabel>Book Cover Image</FormLabel>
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
                            {previewImage && <Image src={previewImage} alt="Cover preview" width={100} height={150} className="rounded-sm object-cover" />}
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
                            This action cannot be undone. This will permanently delete the book
                            from the list.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteBook} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
