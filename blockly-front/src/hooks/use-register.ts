'use client'

import { setAuthCookie } from '@/actions/set-auth-cookie'
import { postUsers, postUsersLogin, type PostUsersBody } from '@/http/api'
import { useMutation } from '@tanstack/react-query'

/**
 * Cria a conta e já entra com os mesmos dados (o cadastro não devolve
 * token). Se só o login falhar, a conta existe: `loggedIn` diz qual caso foi,
 * para mandar a pessoa ao dashboard ou à tela de login.
 */
export function useRegister() {
  return useMutation({
    mutationFn: async (body: PostUsersBody) => {
      await postUsers(body)
      try {
        const { token } = await postUsersLogin({
          email: body.email,
          password: body.password,
        })
        await setAuthCookie(token)
        return { loggedIn: true }
      } catch {
        return { loggedIn: false }
      }
    },
  })
}
