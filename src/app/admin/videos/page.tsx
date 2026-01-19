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
import { Video } from "@/lib/types";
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
import { Skeleton } from "@/components/ui/skeleton";

const videoSchema = z.object({
    title: z.string().min(1, "Title is required"),
    authorId: z.string().min(1, "Author is required"),
    isPremium: z.boolean().default(false),
    duration: z.string().min(1, "Duration is required (e.g., 15:23)"),
});

type VideoFormData = z.infer<typeof videoSchema>;

export default function AdminVideosPage() {
    const { allContent, getAuthorById, authors, addContent, updateContent, deleteContent, isClient } = useData();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingVideo, setEditingVideo] = useState<Video | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [videoToDelete, setVideoToDelete] = useState<Video | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    const videoFileInputRef = useRef<HTMLInputElement>(null);
    const [videoFileName, setVideoFileName] = useState<string | null>(null);

    const fileToDataUri = (file: File) => new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

    const form = useForm<VideoFormData>({
        resolver: zodResolver(videoSchema),
        defaultValues: {
            title: "",
            authorId: "",
            isPremium: false,
            duration: "00:00",
        }
    });

    if (!isClient) {
        return (
            <div className="flex flex-col gap-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold font-headline">Manage Videos</h1>
                    <Button size="sm">
                        <PlusCircle className="mr-2" />
                        Add New Video
                    </Button>
                </div>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[80px]">Thumbnail</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>Author</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Duration</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(3)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-[45px] w-[80px] rounded-sm" /></TableCell>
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

    const videos = allContent.filter(c => c.type === 'video') as Video[];

    const handleOpenForm = (video: Video | null) => {
        setEditingVideo(video);
        if (video) {
            form.reset({
                title: video.title,
                authorId: video.authorId,
                isPremium: video.isPremium,
                duration: video.duration,
            });
            setPreviewImage(video.imageUrl);
            setVideoFileName(video.videoUrl ? 'Existing Video' : null);
        } else {
            form.reset({
                title: "",
                authorId: "",
                isPremium: false,
                duration: "00:00",
            });
            setPreviewImage(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
            setVideoFileName(null);
            if (videoFileInputRef.current) {
                videoFileInputRef.current.value = "";
            }
        }
        setIsFormOpen(true);
    };

    const handleOpenDeleteDialog = (video: Video) => {
        setVideoToDelete(video);
        setIsDeleteDialogOpen(true);
    };

    const onSubmit = async (data: VideoFormData) => {
        const file = fileInputRef.current?.files?.[0];
        let imageUrl = editingVideo?.imageUrl || "https://picsum.photos/seed/newvideo/400/225";
        
        if (file) {
            imageUrl = await fileToDataUri(file);
        }

        const videoFile = videoFileInputRef.current?.files?.[0];
        let videoUrl = (editingVideo as Video | null)?.videoUrl || "";
        if (videoFile) {
            videoUrl = await fileToDataUri(videoFile);
        }

        if (editingVideo) {
            updateContent({ 
                ...editingVideo, 
                ...data,
                imageUrl: imageUrl,
                imageHint: "stage presentation",
                videoUrl: videoUrl,
            });
        } else {
            addContent({ 
                ...data,
                type: 'video',
                imageUrl: imageUrl,
                imageHint: "stage presentation",
                videoUrl: videoUrl,
            });
        }
        setIsFormOpen(false);
        setEditingVideo(null);
    };
    
    const handleDeleteVideo = () => {
        if (videoToDelete) {
            deleteContent(videoToDelete.id);
            setIsDeleteDialogOpen(false);
            setVideoToDelete(null);
        }
    };

    return (
        <>
            <div className="flex flex-col gap-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold font-headline">Manage Videos</h1>
                    <Button size="sm" onClick={() => handleOpenForm(null)}>
                        <PlusCircle className="mr-2" />
                        Add New Video
                    </Button>
                </div>
                
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[80px]">Thumbnail</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>Author</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Duration</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {videos.map(video => {
                            const author = getAuthorById(video.authorId);
                            return (
                                <TableRow key={video.id}>
                                    <TableCell>
                                        <Image src={video.imageUrl} alt={video.title} width={80} height={45} className="rounded-sm object-cover aspect-video" data-ai-hint={video.imageHint}/>
                                    </TableCell>
                                    <TableCell className="font-medium">{video.title}</TableCell>
                                    <TableCell>{author?.name || 'Unknown'}</TableCell>
                                    <TableCell>
                                        <Badge variant={video.isPremium ? 'default' : 'secondary'}>
                                            {video.isPremium ? 'Premium' : 'Free'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{video.duration}</TableCell>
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
                                                <DropdownMenuItem onClick={() => handleOpenForm(video)}>
                                                    Edit
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    className="text-destructive focus:text-destructive"
                                                    onClick={() => handleOpenDeleteDialog(video)}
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
                        <DialogTitle>{editingVideo ? "Edit Video" : "Add New Video"}</DialogTitle>
                        <DialogDescription>
                           {editingVideo ? "Make changes to the video's details." : "Add a new video to your platform."} 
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
                                            <Input placeholder="e.g. Intro to Modern Stoicism" {...field} />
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
                             <div className="grid grid-cols-2 gap-4">
                                <FormField
                                    control={form.control}
                                    name="duration"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Duration</FormLabel>
                                            <FormControl>
                                                <Input placeholder="e.g. 15:23" {...field} />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormItem className="flex flex-col">
                                    <FormLabel>Video Thumbnail</FormLabel>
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
                            {previewImage && <Image src={previewImage} alt="Thumbnail preview" width={160} height={90} className="rounded-sm object-cover aspect-video" />}
                            
                            <FormItem>
                                <FormLabel>Video File</FormLabel>
                                <FormControl>
                                    <Input type="file" accept="video/*" ref={videoFileInputRef} onChange={(e) => {
                                        setVideoFileName(e.target.files?.[0]?.name || null);
                                    }} />
                                </FormControl>
                                {videoFileName && <p className="text-sm text-muted-foreground mt-2">Selected: {videoFileName}</p>}
                                <FormMessage />
                            </FormItem>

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
                            This action cannot be undone. This will permanently delete the video from the list.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteVideo} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
