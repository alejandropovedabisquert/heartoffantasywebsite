import {NextConfig} from 'next';
 
const nextConfig: NextConfig = {
    // La barra final y las // las normaliza proxy.ts en una única redirección 308
    // (si lo hiciera Next antes, /en/ daría dos saltos: /en/ → /en → /)
    skipTrailingSlashRedirect: true,
    allowedDevOrigins: ['http://localhost:3000', 'heartoffantasy.com.local', 'www.heartoffantasy.com.local'],
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'i.ytimg.com',
            },
        ],
    },
};
 
export default nextConfig;