// src/test/mocks/handlers.js
import { http, HttpResponse } from 'msw'
import { setupServer } from 'msw/node'

// Mock de tu API FastAPI
export const handlers = [
  // GET /users-with-status
  http.get('*/users-with-status', () => {
    return HttpResponse.json([
      {
        email: 'user1@test.com',
        full_name: 'Usuario Test 1',
        is_active: true,
        is_verified: true,
        is_superuser: false
      },
      {
        email: 'user2@test.com',
        full_name: 'Usuario Test 2',
        is_active: false,
        is_verified: false,
        is_superuser: false
      }
    ])
  }),

  // PUT /users/:email
  http.put('*/users/:email', async ({ request, params }) => {
    const { email } = params
    const body = await request.json()
    return HttpResponse.json({
      message: 'Usuario actualizado',
      email,
      ...body
    })
  }),

  // POST /auth/register-with-token
  http.post('*/auth/register-with-token', async ({ request }) => {
    const body = await request.json()
    return HttpResponse.json({
      message: 'Usuario registrado',
      ...body
    }, { status: 200 })
  })
]

export const server = setupServer(...handlers)