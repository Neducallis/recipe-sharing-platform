'use client';

import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const hasHandled = useRef(false);

  useEffect(() => {
    if (hasHandled.current) return;
    const success = searchParams.get('success');
    const error = searchParams.get('error');
    if (success) {
      hasHandled.current = true;
      const msg = decodeURIComponent(success);
      queueMicrotask(() => setToast({ message: msg, type: 'success' }));
      const url = new URL(pathname + window.location.search, window.location.origin);
      url.searchParams.delete('success');
      router.replace(url.pathname + (url.searchParams.toString() ? '?' + url.searchParams : '') + window.location.hash, { scroll: false });
    } else if (error) {
      hasHandled.current = true;
      const msg = decodeURIComponent(error);
      queueMicrotask(() => setToast({ message: msg, type: 'error' }));
      const url = new URL(pathname + window.location.search, window.location.origin);
      url.searchParams.delete('error');
      router.replace(url.pathname + (url.searchParams.toString() ? '?' + url.searchParams : ''), { scroll: false });
    }
  }, [searchParams, pathname, router]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  if (!toast) return <>{children}</>;

  return (
    <>
      {children}
      <div className="fixed bottom-4 right-4 z-50 max-w-sm">
        <div
          className={`rounded-lg px-4 py-3 shadow-lg ${
            toast.type === 'success'
              ? 'bg-green-600 text-white'
              : 'bg-red-600 text-white'
          }`}
        >
          <p className="text-sm font-medium">{toast.message}</p>
        </div>
      </div>
    </>
  );
}
