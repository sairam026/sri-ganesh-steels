import * as React from "react";
import { cn } from "@/shared/lib/utils";

export interface FormInputProps extends React.ComponentProps<"input"> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
  containerClassName?: string;
}

export const FormInput = React.forwardRef<HTMLInputElement, FormInputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightElement,
      className,
      containerClassName,
      id,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    return (
      <div className={cn("flex flex-col gap-1.5 w-full", containerClassName)}>
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-bold text-[#0F294A]"
          >
            {label}
          </label>
        )}

        <div className="relative flex items-center">
          {leftIcon && (
            <span className="pointer-events-none absolute left-3 text-[#64748B]">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            className={cn(
              "h-11 w-full rounded-xl border-2 border-[#CBD5E1] bg-white px-3.5 text-sm font-semibold text-[#0F172A] placeholder:text-[#94A3B8] transition-colors outline-none focus:border-[#0F294A] disabled:cursor-not-allowed disabled:bg-[#F8FAFC] disabled:opacity-60",
              leftIcon && "pl-10",
              rightElement && "pr-10",
              error && "border-[#EF4444] focus:border-[#EF4444]",
              className,
            )}
            {...props}
          />

          {rightElement && (
            <span className="absolute right-3 flex items-center">
              {rightElement}
            </span>
          )}
        </div>

        {error ? (
          <p className="text-xs font-semibold text-[#B91C1C]">{error}</p>
        ) : (
          helperText && (
            <p className="text-xs text-[#64748B]">{helperText}</p>
          )
        )}
      </div>
    );
  },
);

FormInput.displayName = "FormInput";
