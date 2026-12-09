import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/shared/components/ui/dialog";
import { cn } from "@/shared/lib/utils";

interface PrimaryModalProps {
  disabled?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  trigger?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

export const PrimaryModal: React.FC<PrimaryModalProps> = ({
  open,
  onOpenChange,
  title,
  description,
  trigger,
  children,
  footer,
  disabled,
  className,
  size = "md",
}) => {
  const sizeClasses = {
    sm: "sm:max-w-[380px]",
    md: "sm:max-w-[520px]",
    lg: "sm:max-w-[700px]",
    xl: "sm:max-w-[960px]",
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (disabled) return;
        onOpenChange?.(nextOpen);
      }}
    >
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}

      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        className={cn(
          "bg-white border border-[#CBD5E1] shadow-2xl rounded-2xl p-6",
          sizeClasses[size],
          className,
        )}
      >
        {(title || description) && (
          <DialogHeader>
            {title && <DialogTitle>{title}</DialogTitle>}
            {description && (
              <DialogDescription>{description}</DialogDescription>
            )}
          </DialogHeader>
        )}

        <div className="min-w-0 w-full py-1">{children}</div>

        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  );
};

export default PrimaryModal;
