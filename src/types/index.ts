// Core types for CyberHub CTF Resource Management System

export interface Category {
  id: number;
  name: string;
  slug: string;
  icon: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface LearningCategory {
  id: number;
  name: string;
  slug: string;
  icon: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Tag {
  id: number;
  name: string;
  color: string;
  usage_count: number;
  created_at: string;
}

export interface Resource {
  id: number;
  name: string;
  category_id: number;
  url?: string;
  description?: string;
  description_html?: string;
  file_path?: string;
  file_name?: string;
  file_size?: number;
  date_added: string;
  date_updated?: string;
  added_by: string;
  rating: number;
  ratings_count: number;
  views: number;
  is_featured: boolean;
  is_active: boolean;
  metadata?: Record<string, any>;

  // Joined data from views
  category_name?: string;
  category_icon?: string;
  tag_names?: string[];
  tag_colors?: string[];
}

export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';

export interface LearningResource {
  id: number;
  title: string;
  description: string;
  url?: string;
  difficulty: DifficultyLevel;
  estimated_time?: number;
  prerequisites?: string;
  date_added: string;
  date_updated?: string;
  added_by: string;
  views: number;
  completed_by: number;
  is_featured: boolean;
  is_active: boolean;
  metadata?: Record<string, any>;

  // Joined data from views
  category_names?: string[];
  category_icons?: string[];
}

export type NoteCategory = 'general' | 'resources' | 'learning' | 'ctf' | 'writeup';

export interface Note {
  id: number;
  title: string;
  content: string;
  category: NoteCategory;
  completed: boolean;
  created_date: string;
  due_date?: string;
  priority: number;
  tags?: string[];
  resource_id?: number;
  learning_resource_id?: number;
  created_at: string;
  updated_at: string;
}

export interface ResourceRating {
  id: number;
  resource_id: number;
  user_identifier: string;
  rating: number;
  created_at: string;
}

export interface UserFavorite {
  id: number;
  user_identifier: string;
  resource_id?: number;
  learning_resource_id?: number;
  created_at: string;
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Form types
export interface CreateResourceForm {
  name: string;
  category_id: number;
  url?: string;
  description?: string;
  tags: string[];
  file?: File;
}

export interface CreateLearningResourceForm {
  title: string;
  description: string;
  url?: string;
  difficulty: DifficultyLevel;
  estimated_time?: number;
  prerequisites?: string;
  category_ids: number[];
}

export interface CreateNoteForm {
  title: string;
  content: string;
  category: NoteCategory;
  due_date?: string;
  priority: number;
  tags?: string[];
  resource_id?: number;
  learning_resource_id?: number;
}

// Analytics types
export interface Analytics {
  categories: Record<string, number>;
  popular_tags: Record<string, number>;
  most_viewed: Array<{
    id: number;
    name: string;
    views: number;
  }>;
  most_rated: Array<{
    id: number;
    name: string;
    rating: number;
    ratings_count: number;
  }>;
}

// Search types
export interface SearchFilters {
  category?: string;
  tags?: string[];
  difficulty?: DifficultyLevel;
  rating_min?: number;
  date_from?: string;
  date_to?: string;
}

export interface SearchResult {
  id: number;
  name: string;
  category_name: string;
  description: string;
  rating: number;
  views: number;
  rank: number;
}