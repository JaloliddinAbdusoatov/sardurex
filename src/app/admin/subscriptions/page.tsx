'use client';
import { Button } from "@/components/ui/button";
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
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminSubscriptionsPage() {
    const { subscriptionTiers, isClient } = useData();
    
    if (!isClient) {
        return (
            <div className="flex flex-col gap-8">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold font-headline">Manage Subscription Plans</h1>
                </div>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Plan Name</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Billing Period</TableHead>
                            <TableHead>Popular</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(5)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                                <TableCell><Skeleton className="h-9 w-16" /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        );
    }
    
    return (
        <div className="flex flex-col gap-8">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold font-headline">Manage Subscription Plans</h1>
            </div>

            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Plan Name</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Billing Period</TableHead>
                        <TableHead>Popular</TableHead>
                        <TableHead>Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {subscriptionTiers.map(tier => {
                        return (
                            <TableRow key={tier.id}>
                                <TableCell className="font-medium">{tier.name}</TableCell>
                                <TableCell>{tier.price}</TableCell>
                                <TableCell>{tier.priceSuffix ? tier.priceSuffix.replace('/', '') : '-'}</TableCell>
                                <TableCell>
                                    {tier.isPopular && <Badge>Popular</Badge>}
                                </TableCell>
                                <TableCell>
                                    <Button variant="outline" size="sm">Edit</Button>
                                </TableCell>
                            </TableRow>
                        )
                    })}
                </TableBody>
            </Table>
        </div>
    );
}
