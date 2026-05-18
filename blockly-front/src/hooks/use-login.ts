'use client'

import { setAuthCookie } from '@/actions/set-auth-cookie'
import { postUsersLogin, PostUsersLoginBody } from '@/http/api'
import { useMutation } from '@tanstack/react-query'

export function useLogin() {
  return useMutation({
    mutationFn: async (body: PostUsersLoginBody) => {
      const { token } = await postUsersLogin(body)
      await setAuthCookie(token)
    },
  })
}
