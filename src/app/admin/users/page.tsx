'use client';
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
import Image from "next/image";
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Timestamp } from "firebase/firestore";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminUsersPage() {
    const { users, isLoading } = useData();

    const formatDate = (date: string | Date | Timestamp) => {
        if (!date) return "N/A";
        const dateObj = date instanceof Timestamp ? date.toDate() : new Date(date);
        try {
            return format(dateObj, 'PPP');
        } catch (e) {
            return "Invalid Date";
        }
    }

    return (
        <div className="flex flex-col gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>
                        A list of all users who have registered on the platform.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[80px]">Avatar</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Subscription</TableHead>
                                <TableHead>Registered</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                [...Array(5)].map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell><Skeleton className="h-10 w-10 rounded-full" /></TableCell>
                                        <TableCell><Skeleton className="h-5 w-36" /></TableCell>
                                        <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                                        <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                                        <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                users.map(user => (
                                    <TableRow key={user.id}>
                                        <TableCell>
                                            <Image src={user.avatarUrl} alt={user.name} width={40} height={40} className="rounded-full" data-ai-hint={user.imageHint} />
                                        </TableCell>
                                        <TableCell className="font-medium">{user.name}</TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell>
                                            <Badge variant={user.subscription === 'premium' ? 'default' : 'secondary'} className={user.subscription === 'premium' ? "bg-primary/10 text-primary border-primary/20" : ""}>
                                                {user.subscription}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>{formatDate(user.registeredDate)}</TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
