import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { cn } from "@/shared/lib/utils";

export interface DropdownOption {
  label: string;
  value: string;
}

interface FormDropDownProps {
  label?: string;
  placeholder?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  options: DropdownOption[];
  error?: string;
  disabled?: boolean;
  className?: string;
  containerClassName?: string;
}

export const FormDropDown: React.FC<FormDropDownProps> = ({
  label,
  placeholder = "ఎంచుకోండి...",
  value,
  onValueChange,
  options,
  error,
  disabled,
  className,
  containerClassName,
}) => {
  return (
    <div className={cn("flex flex-col gap-1.5 w-full", containerClassName)}>
      {label && (
        <label className="text-xs font-bold text-[#0F294A]">{label}</label>
      )}

      <Select value={value} onValueChange={onValueChange} disabled={disabled}>
        <SelectTrigger
          className={cn(
            error && "border-[#EF4444] focus:border-[#EF4444]",
            className,
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {error && <p className="text-xs font-semibold text-[#B91C1C]">{error}</p>}
    </div>
  );
};
