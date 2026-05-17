import { config } from 'dotenv'
import { defineConfig } from 'orval'

config({ path: '.env.local' })

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL

if (!backendUrl) {
  throw new Error('NEXT_PUBLIC_BACKEND_URL não definida em .env.local')
}

export default defineConfig({
  api: {
    input: `${backendUrl}/docs/json`,
    output: {
      target: './src/http/api.ts',
      client: 'fetch',
      httpClient: 'fetch',
      clean: true,
      override: {
        mutator: {
          path: './src/lib/fetch-client.ts',
          name: 'customFetch',
        },
        fetch: {
          includeHttpResponseReturnType: false,
        },
      },
    },
  },
})
