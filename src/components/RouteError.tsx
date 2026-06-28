import { useRouter } from '@tanstack/react-router';
import { ApiError } from '../lib/api/client';

export function RouteError({ error }: { error: any }) {
    const router = useRouter();
    const isDev = import.meta.env.DEV;

    return (
        <div className="min-h-[400px] flex flex-col items-center justify-center p-6 text-center">
            <div className="bg-red-50 p-4 rounded-full mb-4">
                <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900">This page didn't load</h2>
            <p className="text-gray-500 mt-2 mb-6 max-w-md">
                {error instanceof ApiError ? error.message : "Something went wrong while loading this page."}
            </p>
            {isDev && error && (
                <pre className="mb-6 p-4 bg-slate-100 rounded text-left text-xs overflow-auto max-w-full text-slate-700 border border-slate-200">
                    {JSON.stringify(error, null, 2)}
                </pre>
            )}
            <div className="flex gap-3">
                <button
                    onClick={() => router.invalidate()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium"
                >
                    Try again
                </button>
            </div>
        </div>
    );
}