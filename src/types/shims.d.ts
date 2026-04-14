declare module 'react' {
  export type ReactNode = any;
  export type PropsWithChildren<P> = P & { children?: ReactNode };
  export type HTMLAttributes<T = Element> = { [key: string]: any };
  export type DOMAttributes<T = Element> = { [key: string]: any };
  export type ChangeEvent<T = Element> = any;
  export type FormEvent<T = Element> = any;
  export function useState<S>(state: S | (() => S)): [S, (value: S | ((prevState: S) => S)) => void];
  export function useRef<T>(initialValue: T | null): { current: T | null };
  export function useEffect(effect: () => void | (() => void), deps?: any[]): void;
  export function useCallback<T extends (...args: any[]) => any>(callback: T, deps: any[]): T;
  export function createElement(type: any, props: any, ...children: any[]): any;
}

declare module 'lucide-react' {
  import type { ComponentType, SVGProps } from 'react';
  export const ArrowLeft: ComponentType<SVGProps<SVGSVGElement>>;
  export const Upload: ComponentType<SVGProps<SVGSVGElement>>;
  export const X: ComponentType<SVGProps<SVGSVGElement>>;
  export const Camera: ComponentType<SVGProps<SVGSVGElement>>;
  export const AlertTriangle: ComponentType<SVGProps<SVGSVGElement>>;
  export const MessageCircle: ComponentType<SVGProps<SVGSVGElement>>;
  export const Send: ComponentType<SVGProps<SVGSVGElement>>;
  export const Shield: ComponentType<SVGProps<SVGSVGElement>>;
  export const Eye: ComponentType<SVGProps<SVGSVGElement>>;
  export const MessageSquare: ComponentType<SVGProps<SVGSVGElement>>;
  export const Sparkles: ComponentType<SVGProps<SVGSVGElement>>;
  export const Package: ComponentType<SVGProps<SVGSVGElement>>;
  export const Settings: ComponentType<SVGProps<SVGSVGElement>>;
  export const Star: ComponentType<SVGProps<SVGSVGElement>>;
  export const BarChart3: ComponentType<SVGProps<SVGSVGElement>>;
  export const Edit: ComponentType<SVGProps<SVGSVGElement>>;
  export const Trash2: ComponentType<SVGProps<SVGSVGElement>>;
  export const Bell: ComponentType<SVGProps<SVGSVGElement>>;
  export const Check: ComponentType<SVGProps<SVGSVGElement>>;
  export const Loader2: ComponentType<SVGProps<SVGSVGElement>>;
  export const Crown: ComponentType<SVGProps<SVGSVGElement>>;
  export const Zap: ComponentType<SVGProps<SVGSVGElement>>;
  export const Mail: ComponentType<SVGProps<SVGSVGElement>>;
  export default any;
}

declare module 'sonner' {
  export const toast: {
    success(message: string): void;
    error(message: string): void;
    warning(message: string): void;
  };
}

declare module 'react/jsx-runtime' {
  export function jsx(type: any, props: any, key?: any): any;
  export function jsxs(type: any, props: any, key?: any): any;
  export function jsxDEV(type: any, props: any, key?: any, isStaticChildren?: any, source?: any, self?: any): any;
}

declare module 'vitest/globals' {
  export const describe: any;
  export const it: any;
  export const test: any;
  export const expect: any;
  export const beforeEach: any;
  export const afterEach: any;
}

declare module '@supabase/supabase-js' {
  export type RealtimePostgresChangesPayload<T = any> = any;
  export default any;
}
