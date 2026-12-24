import path from 'node:path';
import type {NextConfig} from 'next';

const config: NextConfig = {
  transpilePackages: ['@arx/db', '@arx/historias', '@arx/personaje', '@arx/servicios'],
  serverExternalPackages: ['@electric-sql/pglite', 'sharp'],
  turbopack: {root: path.resolve(import.meta.dirname, '../..')},
};
export default config;
