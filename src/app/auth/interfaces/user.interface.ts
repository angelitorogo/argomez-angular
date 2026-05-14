export interface User {
  id: string;
  email: string;
  fullname: string;
  role: 'ADMIN' | 'USER' | 'USERPRO';
  image?: string;
  telephone?: string | null;
  active?: boolean;
  created_at?: Date | string;
  updated_at?: Date | string;
}
