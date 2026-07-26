import * as React from "react";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface Igreja {
  id: string;
  nome: string;
}

interface ComboboxIgrejaProps {
  igrejas: Igreja[];
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  id?: string;
}

export function ComboboxIgreja({
  igrejas,
  value,
  onValueChange,
  placeholder = "Selecione uma igreja...",
  disabled = false,
  id,
}: ComboboxIgrejaProps) {
  const [open, setOpen] = React.useState(false);

  const selectedIgreja = igrejas.find((igreja) => igreja.id === value);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
          disabled={disabled}
        >
          {selectedIgreja ? selectedIgreja.nome : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full min-w-[300px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Pesquisar igreja..." />
          <CommandList>
            <CommandEmpty>Nenhuma igreja encontrada.</CommandEmpty>
            <CommandGroup>
              {igrejas.map((igreja) => (
                <CommandItem
                  key={igreja.id}
                  value={igreja.nome}
                  onSelect={() => {
                    onValueChange(igreja.id === value ? "" : igreja.id);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === igreja.id ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {igreja.nome}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
