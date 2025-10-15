export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  dob?: string;
  gender?: string;
  roles?: string[];
  profileImage?: string | null;
  bio?: string | null;          
  createdAt?: string;
}

export interface PostCardUser {
  fullName: string;
  imagePath: string | null;
}

