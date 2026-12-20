import type { Persistence } from '@firebase/auth';

// The public typings of @firebase/auth omit the React Native entry point, although Metro bundles it at runtime.
declare module '@firebase/auth' {
  export function getReactNativePersistence(storage: {
    setItem(key: string, value: string): Promise<void>;
    getItem(key: string): Promise<string | null>;
    removeItem(key: string): Promise<void>;
  }): Persistence;
}
