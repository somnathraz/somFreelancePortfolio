// Lets node:test load app modules: resolves the "@/" alias and swaps Google
// Calendar for an in-memory stub, so no test can create a real event.
import { registerHooks } from 'node:module';

const src = new URL('../../src/', import.meta.url);

registerHooks({
    resolve(specifier, context, nextResolve) {
        if (specifier === '@/lib/google-calendar') {
            return nextResolve(new URL('./google-calendar-stub.mjs', import.meta.url).href, context);
        }
        if (specifier.startsWith('@/')) {
            return nextResolve(new URL(`${specifier.slice(2)}.ts`, src).href, context);
        }
        if (specifier === 'next/server') return nextResolve('next/server.js', context);
        return nextResolve(specifier, context);
    },
});
