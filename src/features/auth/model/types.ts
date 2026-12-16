export interface User {
  id: string
  name: string
  email: string
  position: string
}

export interface Credentials {
  email: string
  password: string
}

export interface AuthResponse {
  token: string
  user: User
}

export type ProfileUpdate = Pick<User, 'name' | 'position'>
