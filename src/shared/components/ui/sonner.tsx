import { Toaster as Sonner, type ToasterProps } from "sonner";

export function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      position="top-right"
      richColors
      toastOptions={{
        classNames: {
          toast:
            "rounded-xl border border-[#CBD5E1] bg-white text-[#0F172A] shadow-lg font-sans",
        },
      }}
      {...props}
    />
  );
}
