/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{js,jsx}'],
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'ui-sans-serif', 'system-ui'],
            },
            colors: {
                // Core brand palette
                vault: {
                    50: '#f0f9ff',
                    100: '#e0f2fe',
                    200: '#bae6fd',
                    300: '#7dd3fc',
                    400: '#38bdf8',
                    500: '#0ea5e9',
                    600: '#0284c7',
                    700: '#0369a1',
                    800: '#075985',
                    900: '#0c4a6e',
                },
                // Dark UI surfaces
                dark: {
                    900: '#080b14',
                    800: '#0d1117',
                    750: '#111827',
                    700: '#161d2e',
                    600: '#1e2840',
                    500: '#243050',
                    400: '#2d3d5c',
                    300: '#394d6e',
                    200: '#4a6080',
                    100: '#6b82a0',
                },
                // Accent / AI purple
                ai: {
                    900: '#1a0533',
                    800: '#2d0a5c',
                    700: '#4a1587',
                    600: '#6d28d9',
                    500: '#7c3aed',
                    400: '#8b5cf6',
                    300: '#a78bfa',
                    200: '#c4b5fd',
                    100: '#ede9fe',
                },
            },
            backgroundImage: {
                'glass': 'linear-gradient(135deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))',
                'glass-strong': 'linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.04))',
                'aurora': 'radial-gradient(ellipse 80% 80% at 50% -20%, rgba(120,119,198,0.3), rgba(255,255,255,0))',
                'ai-glow': 'radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 70%)',
                'vault-gradient': 'linear-gradient(135deg, #0ea5e9 0%, #8b5cf6 100%)',
            },
            boxShadow: {
                'glass': '0 4px 16px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.08)',
                'glass-hover': '0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.12)',
                'glow-blue': '0 0 20px rgba(14,165,233,0.3)',
                'glow-purple': '0 0 20px rgba(124,58,237,0.4)',
                'glow-sm': '0 0 10px rgba(14,165,233,0.2)',
            },
            animation: {
                'spin-slow': 'spin 3s linear infinite',
                'pulse-slow': 'pulse 3s ease-in-out infinite',
                'float': 'float 6s ease-in-out infinite',
                'shimmer': 'shimmer 2s linear infinite',
                'aurora': 'aurora 8s ease-in-out infinite alternate',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                },
                aurora: {
                    '0%': { backgroundPosition: '0% 50%' },
                    '100%': { backgroundPosition: '100% 50%' },
                },
            },
            backdropBlur: {
                xs: '2px',
            },
            borderRadius: {
                '2xl': '1rem',
                '3xl': '1.5rem',
            },
        },
    },
    plugins: [],
}
