import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

// Client-side Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server-side Supabase client with service role key (for API routes)
export const createServerSupabaseClient = () => {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!serviceRoleKey) {
    // Fallback to anon key for development
    return createClient(supabaseUrl, supabaseAnonKey);
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
};

// Database helper functions
export class DatabaseService {
  private client;

  constructor(useServiceRole = false) {
    this.client = useServiceRole ? createServerSupabaseClient() : supabase;
  }

  // Resources
  async getResources(filters?: {
    category?: string;
    tags?: string[];
    search?: string;
    limit?: number;
    offset?: number;
  }) {
    let query = this.client
      .from('resources_with_details')
      .select('*')
      .eq('is_active', true);

    if (filters?.category) {
      query = query.eq('category_name', filters.category);
    }

    if (filters?.search) {
      query = query.or(`name.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }

    if (filters?.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
    }

    query = query.order('date_added', { ascending: false });

    return query;
  }

  async getResourceById(id: number) {
    return this.client
      .from('resources_with_details')
      .select('*')
      .eq('id', id)
      .eq('is_active', true)
      .single();
  }

  async createResource(data: any) {
    return this.client
      .from('resources')
      .insert(data)
      .select()
      .single();
  }

  async updateResource(id: number, data: any) {
    return this.client
      .from('resources')
      .update(data)
      .eq('id', id)
      .select()
      .single();
  }

  async deleteResource(id: number) {
    return this.client
      .from('resources')
      .update({ is_active: false })
      .eq('id', id);
  }

  async incrementResourceViews(id: number) {
    return this.client.rpc('increment_resource_views', { resource_id: id });
  }

  // Learning Resources
  async getLearningResources(filters?: {
    difficulty?: string;
    categories?: string[];
    limit?: number;
    offset?: number;
  }) {
    let query = this.client
      .from('learning_resources_with_details')
      .select('*')
      .eq('is_active', true);

    if (filters?.difficulty) {
      query = query.eq('difficulty', filters.difficulty);
    }

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }

    if (filters?.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
    }

    query = query.order('date_added', { ascending: false });

    return query;
  }

  async getLearningResourceById(id: number) {
    return this.client
      .from('learning_resources_with_details')
      .select('*')
      .eq('id', id)
      .eq('is_active', true)
      .single();
  }

  async createLearningResource(data: any) {
    return this.client
      .from('learning_resources')
      .insert(data)
      .select()
      .single();
  }

  // Notes
  async getNotes(filters?: {
    category?: string;
    completed?: boolean;
    limit?: number;
    offset?: number;
  }) {
    let query = this.client
      .from('notes')
      .select('*');

    if (filters?.category) {
      query = query.eq('category', filters.category);
    }

    if (filters?.completed !== undefined) {
      query = query.eq('completed', filters.completed);
    }

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }

    if (filters?.offset) {
      query = query.range(filters.offset, filters.offset + (filters.limit || 10) - 1);
    }

    query = query.order('created_at', { ascending: false });

    return query;
  }

  async getNoteById(id: number) {
    return this.client
      .from('notes')
      .select('*')
      .eq('id', id)
      .single();
  }

  async createNote(data: any) {
    return this.client
      .from('notes')
      .insert(data)
      .select()
      .single();
  }

  async updateNote(id: number, data: any) {
    return this.client
      .from('notes')
      .update(data)
      .eq('id', id)
      .select()
      .single();
  }

  async deleteNote(id: number) {
    return this.client
      .from('notes')
      .delete()
      .eq('id', id);
  }

  // Categories
  async getCategories() {
    return this.client
      .from('categories')
      .select('*')
      .order('name');
  }

  async getLearningCategories() {
    return this.client
      .from('learning_categories')
      .select('*')
      .order('name');
  }

  // Tags
  async getTags() {
    return this.client
      .from('tags')
      .select('*')
      .order('usage_count', { ascending: false });
  }

  async getPopularTags(limit = 10) {
    return this.client
      .from('popular_tags')
      .select('*')
      .limit(limit);
  }

  // Analytics
  async getAnalytics() {
    const [categoriesResult, tagsResult, viewedResult, ratedResult] = await Promise.all([
      this.client.rpc('get_category_distribution'),
      this.client.rpc('get_popular_tags_analytics'),
      this.client.rpc('get_most_viewed_resources', { limit_count: 5 }),
      this.client.rpc('get_most_rated_resources', { limit_count: 5 })
    ]);

    return {
      categories: categoriesResult.data || {},
      popular_tags: tagsResult.data || {},
      most_viewed: viewedResult.data || [],
      most_rated: ratedResult.data || []
    };
  }

  // Search
  async searchResources(searchTerm: string, limit = 20) {
    return this.client.rpc('search_resources', {
      search_term: searchTerm
    }).limit(limit);
  }

  async getSimilarResources(resourceId: number, limit = 3) {
    return this.client.rpc('get_similar_resources', {
      resource_id_param: resourceId,
      limit_count: limit
    });
  }
}