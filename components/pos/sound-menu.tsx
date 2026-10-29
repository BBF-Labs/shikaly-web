"use client";

import { Volume2, VolumeX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { SOUND_VOLUME_STEPS, type ISoundSettings } from "@/lib";
import { cn } from "@/lib/utils";

export interface SoundMenuProps {
  settings: ISoundSettings;
  onMuted: (muted: boolean) => void;
  onVolume: (volume: number) => void;
  className?: string;
}

// The till's sound switch: on or off, and how loud, for this till only.
export function SoundMenu({ settings, onMuted, onVolume, className }: SoundMenuProps) {
  const off = settings.muted || settings.volume <= 0;

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="default"
            aria-label={off ? "Sounds off" : "Sounds on"}
            title="Sounds"
            className={cn(
              "h-11 shrink-0 rounded-full bg-(--lp-surface) text-(--lp-ink) hover:bg-(--lp-raise) hover:text-(--lp-ink) font-semibold text-sm",
              className,
            )}
            icon={off ? <VolumeX className="size-4" aria-hidden="true" /> : <Volume2 className="size-4" aria-hidden="true" />}
          >
            <span className="hidden xl:inline">Sounds</span>
          </Button>
        }
      />
      <PopoverContent align="end" className="w-64 rounded-[1.25rem] bg-(--lp-bg) shadow-[0_16px_40px_rgb(20_21_20/0.16)]">
        <PopoverTitle className="text-base font-semibold">Sounds on this till</PopoverTitle>
        <Button
          type="button"
          variant={off ? "outline" : "dark"}
          aria-pressed={!off}
          onClick={() => onMuted(!settings.muted)}
          icon={off ? <VolumeX className="size-4" aria-hidden="true" /> : <Volume2 className="size-4" aria-hidden="true" />}
          className="h-11 w-full justify-center rounded-full font-semibold"
        >
          {off ? "Sounds off" : "Sounds on"}
        </Button>
        <div role="group" aria-label="Volume" className="grid grid-cols-3 gap-1.5 rounded-full bg-(--lp-surface) p-1">
          {SOUND_VOLUME_STEPS.map((step) => {
            const selected = !settings.muted && settings.volume === step.value;
            return (
              <Button
                key={step.label}
                type="button"
                variant="ghost"
                aria-pressed={selected}
                onClick={() => onVolume(step.value)}
                className={cn(
                  "h-9 rounded-full text-sm font-semibold",
                  selected ? "bg-(--lp-ink) text-(--lp-bg) hover:bg-(--lp-ink) hover:text-(--lp-bg)" : "text-(--lp-muted) hover:text-(--lp-ink)",
                )}
              >
                {step.label}
              </Button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
