import { env } from '@/lib/env'
import 'dotenv/config'
import { defineConfig } from 'orval'


export default defineConfig({
  api: {
    input: `${env.NEXT_PUBLIC_BACKEND_URL}/docs/json`,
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