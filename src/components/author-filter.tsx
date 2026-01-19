'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useData } from "@/context/data-context"

interface AuthorFilterProps {
  selectedAuthor: string;
  onAuthorChange: (authorId: string) => void;
}

export function AuthorFilter({ selectedAuthor, onAuthorChange }: AuthorFilterProps) {
  const { authors } = useData();
  return (
    <div className="flex items-center gap-4">
        <p className="text-sm font-medium text-muted-foreground">Filter by author:</p>
        <Select value={selectedAuthor} onValueChange={onAuthorChange}>
            <SelectTrigger className="w-[280px]">
                <SelectValue placeholder="Select an author" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">All Authors</SelectItem>
                {authors.map(author => (
                    <SelectItem key={author.id} value={author.id}>
                        {author.name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    </div>
  )
}
