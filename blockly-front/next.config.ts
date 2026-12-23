import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Só no next dev: deixa abrir pelo celular no IP da rede local
  // (http://192.168.x.x:3000). O curinga cobre a troca de IP pelo roteador
  allowedDevOrigins: ['192.168.*.*'],
  images: {
    unoptimized: true,
  },
}

export default nextConfig
