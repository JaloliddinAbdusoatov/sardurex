'use client';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "next-themes";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Sun, Moon } from "lucide-react";

export default function AdminSettingsPage() {
    const { toast } = useToast();
    const { theme, setTheme } = useTheme();

    const handleSaveChanges = (event: React.FormEvent) => {
        event.preventDefault();
        toast({
            title: "Settings Saved",
            description: "Admin settings have been updated (simulation).",
        });
    }

  return (
    <div className="flex flex-col gap-8">
        <h1 className="text-3xl font-bold font-headline">Admin Settings</h1>
        <Card>
            <CardHeader>
                <CardTitle>Appearance</CardTitle>
                <CardDescription>Customize the look and feel of the entire application.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    <Label className="text-base">Theme</Label>
                    <RadioGroup
                        value={theme}
                        onValueChange={setTheme}
                        className="grid grid-cols-3 gap-4 pt-2"
                    >
                        <div>
                            <RadioGroupItem value="light" id="light" className="peer sr-only" />
                            <Label
                                htmlFor="light"
                                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                            >
                                <Sun className="mb-2 h-6 w-6" />
                                Light
                            </Label>
                        </div>
                            <div>
                            <RadioGroupItem value="dark" id="dark" className="peer sr-only" />
                            <Label
                                htmlFor="dark"
                                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                            >
                                <Moon className="mb-2 h-6 w-6" />
                                Dark
                            </Label>
                        </div>
                            <div>
                            <RadioGroupItem value="system" id="system" className="peer sr-only" />
                            <Label
                                htmlFor="system"
                                className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-laptop mb-2 h-6 w-6"><path d="M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55A1 1 0 0 1 20.24 20H3.76a1 1 0 0 1-.97-1.45L4 16"/></svg>
                                System
                            </Label>
                        </div>
                    </RadioGroup>
                </div>
            </CardContent>
        </Card>
        <div className="flex justify-start">
             <Button onClick={handleSaveChanges}>Save Admin Settings</Button>
        </div>
    </div>
  );
}
