export interface Product {
  id: string;
  title: string;
  price: number;
  currency: string;
  images: string[];
  condition: 'New' | 'Like New' | 'Good' | 'Fair';
  category: string;
  delivery: string;
  description: string;
  views: number;
  created_at: string;
  seller_id: string;
  seller_name: string;
  seller_location: string;
  seller_country: string;
  seller_avatar?: string;
  seller_verified: boolean;
  status: 'approved' | 'pending' | 'rejected';
  boosted: boolean;
}

export interface Seller {
  id: string;
  name: string;
  email: string;
  contact_name: string;
  country: string;
  location: string;
  avatar_url?: string;
  verified: boolean;
  created_at: string;
  terms_accepted: boolean;
}

export interface Review {
  id: string;
  product_id: string;
  user_id: string;
  user_name: string;
  user_avatar?: string;
  rating: number;
  comment: string;
  created_at: string;
  replies: ReviewReply[];
}

export interface ReviewReply {
  id: string;
  review_id: string;
  user_id: string;
  user_name: string;
  comment: string;
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  read: boolean;
  created_at: string;
}

export interface Conversation {
  id: string;
  product_id: string;
  product_title: string;
  product_image: string;
  buyer_id: string;
  buyer_name: string;
  seller_id: string;
  seller_name: string;
  last_message: string;
  last_message_at: string;
  unread_count: number;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'message' | 'review' | 'view' | 'boost' | 'report' | 'system';
  title: string;
  body: string;
  read: boolean;
  created_at: string;
  link?: string;
}

export interface BoostTier {
  id: string;
  name: string;
  price: number;
  currency: string;
  target_views: number;
  duration_days: number;
  benefits: string[];
}
