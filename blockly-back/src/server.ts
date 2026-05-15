import { app } from './app.js'
import { env } from './config/env.js'

app.listen({ port: env.PORT }).then(() => {
  console.log(`HTTP Server Running! http://localhost:${env.PORT}`)
})
