"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Combobox } from "@/components/ui/combobox";
import { Button } from "@/components/ui/button";

const CITIES = [
  { value: "sf", label: "San Francisco" },
  { value: "la", label: "Los Angeles" },
  { value: "sd", label: "San Diego" },
];

export function PrimitivesDemo() {
  const [city, setCity] = useState<string>();

  return (
    <div className="flex flex-col gap-6">
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">Tab A</TabsTrigger>
          <TabsTrigger value="b">Tab B</TabsTrigger>
        </TabsList>
        <TabsContent value="a" className="text-sm text-muted-foreground">
          Tab A content.
        </TabsContent>
        <TabsContent value="b" className="text-sm text-muted-foreground">
          Tab B content.
        </TabsContent>
      </Tabs>

      <div className="flex flex-wrap items-center gap-3">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="secondary" size="sm">
              Open dialog
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>Dialog</DialogTitle>
            <p className="mt-2 text-sm text-muted-foreground">
              Accessible Radix dialog with focus trap and escape-to-close.
            </p>
          </DialogContent>
        </Dialog>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="secondary" size="sm">
              Open sheet
            </Button>
          </SheetTrigger>
          <SheetContent side="right">
            <SheetTitle>Sheet / drawer</SheetTitle>
            <p className="mt-2 text-sm text-muted-foreground">
              Side drawer; use <code>side=&quot;bottom&quot;</code> for a mobile
              bottom sheet.
            </p>
          </SheetContent>
        </Sheet>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="secondary" size="sm">
              Open popover
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-56">
            <p className="px-2 py-1 text-sm">Popover content.</p>
          </PopoverContent>
        </Popover>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="secondary" size="sm">
              Hover me
            </Button>
          </TooltipTrigger>
          <TooltipContent>Tooltip text</TooltipContent>
        </Tooltip>

        <Avatar>
          <AvatarFallback>DS</AvatarFallback>
        </Avatar>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Select defaultValue="sf">
          <SelectTrigger className="w-44" aria-label="City">
            <SelectValue placeholder="Pick a city" />
          </SelectTrigger>
          <SelectContent>
            {CITIES.map((c) => (
              <SelectItem key={c.value} value={c.value}>
                {c.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Combobox
          items={CITIES}
          value={city}
          onChange={setCity}
          placeholder="Search a city…"
        />
      </div>

      <Accordion type="single" collapsible className="max-w-md">
        <AccordionItem value="one">
          <AccordionTrigger>What is this?</AccordionTrigger>
          <AccordionContent>A Radix accordion item.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="two">
          <AccordionTrigger>Is it accessible?</AccordionTrigger>
          <AccordionContent>Yes — keyboard and ARIA out of the box.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
