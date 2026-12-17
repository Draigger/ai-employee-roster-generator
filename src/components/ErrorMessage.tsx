import { AlertCircle } from 'lucide-react';

export function ErrorMessage({ children }: { children: string }) {
  if (!children) return null;

  return (
    <p role="alert" className="flex max-w-2xl items-start gap-2 rounded-md bg-red-50 px-3 py-2 text-[15px] text-red-800">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}
