import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useEffect } from "react";
import { UseFormReturn } from "react-hook-form";

interface NumericFieldGroupProps {
  form: UseFormReturn<any>;
  label: string;
  namePrefix: string;
  showTotal?: boolean;
}

export function NumericFieldGroup({ form, label, namePrefix, showTotal = true }: NumericFieldGroupProps) {
  const homensName = `${namePrefix}.homens`;
  const mulheresName = `${namePrefix}.mulheres`;
  const totalName = `${namePrefix}.total`;

  const homens = form.watch(homensName) || 0;
  const mulheres = form.watch(mulheresName) || 0;

  useEffect(() => {
    if (showTotal) {
      const total = Number(homens) + Number(mulheres);
      form.setValue(totalName, total);
    }
  }, [homens, mulheres, showTotal, form, totalName]);

  return (
    <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
      <Label className="text-base font-medium">{label}</Label>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <Label htmlFor={homensName} className="text-sm text-muted-foreground">Homens</Label>
          <Input
            id={homensName}
            type="number"
            min="0"
            {...form.register(homensName, { valueAsNumber: true })}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor={mulheresName} className="text-sm text-muted-foreground">Mulheres</Label>
          <Input
            id={mulheresName}
            type="number"
            min="0"
            {...form.register(mulheresName, { valueAsNumber: true })}
            className="mt-1"
          />
        </div>
        {showTotal && (
          <div>
            <Label htmlFor={totalName} className="text-sm text-muted-foreground">Total</Label>
            <Input
              id={totalName}
              type="number"
              {...form.register(totalName, { valueAsNumber: true })}
              className="mt-1 bg-muted"
              readOnly
            />
          </div>
        )}
      </div>
    </div>
  );
}
