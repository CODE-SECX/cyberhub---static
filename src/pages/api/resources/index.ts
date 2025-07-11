import { NextApiRequest, NextApiResponse } from 'next';
import { DatabaseService } from '@/lib/supabase';
import { ApiResponse, Resource, PaginatedResponse } from '@/types';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse<Resource[] | PaginatedResponse<Resource> | Resource>>
) {
  const db = new DatabaseService(true);

  try {
    switch (req.method) {
      case 'GET':
        return await handleGetResources(req, res, db);
      case 'POST':
        return await handleCreateResource(req, res, db);
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }
  } catch (error) {
    console.error('API Error:', error);
    return res.status(500).json({
      error: 'Internal Server Error',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}

async function handleGetResources(
  req: NextApiRequest,
  res: NextApiResponse,
  db: DatabaseService
) {
  const {
    page = '1',
    limit = '10',
    category,
    search,
    tags,
    sort = 'date_added',
    order = 'desc'
  } = req.query;

  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const offset = (pageNum - 1) * limitNum;

  // Parse tags if provided
  const tagArray = tags ? (tags as string).split(',').map(tag => tag.trim()) : undefined;

  const filters = {
    category: category as string,
    search: search as string,
    tags: tagArray,
    limit: limitNum,
    offset
  };

  const result = await db.getResources(filters);

  if (result.error) {
    return res.status(400).json({ error: result.error.message });
  }

  // Get total count for pagination
  const countResult = await db.getResourcesCount(filters);
  const total = countResult.data?.[0]?.count || 0;
  const totalPages = Math.ceil(total / limitNum);

  const paginatedResponse: PaginatedResponse<Resource> = {
    data: result.data || [],
    total,
    page: pageNum,
    limit: limitNum,
    totalPages
  };

  return res.status(200).json({ data: paginatedResponse });
}

async function handleCreateResource(
  req: NextApiRequest,
  res: NextApiResponse,
  db: DatabaseService
) {
  const {
    name,
    category_id,
    url,
    description,
    tags = [],
    added_by = 'Anonymous'
  } = req.body;

  // Validation
  if (!name || !category_id) {
    return res.status(400).json({
      error: 'Missing required fields',
      message: 'Name and category_id are required'
    });
  }

  // Create resource
  const resourceData = {
    name,
    category_id: parseInt(category_id, 10),
    url: url || null,
    description: description || null,
    added_by,
    date_added: new Date().toISOString(),
    is_active: true
  };

  const result = await db.createResource(resourceData);

  if (result.error) {
    return res.status(400).json({ error: result.error.message });
  }

  const resource = result.data;

  // Handle tags if provided
  if (tags.length > 0 && resource) {
    for (const tagName of tags) {
      if (tagName.trim()) {
        // Get or create tag
        const tagResult = await db.getOrCreateTag(tagName.trim());
        if (tagResult.data) {
          // Create resource-tag relationship
          await db.createResourceTag(resource.id, tagResult.data.id);
        }
      }
    }
  }

  // Fetch the complete resource with details
  const completeResource = await db.getResourceById(resource.id);

  return res.status(201).json({
    data: completeResource.data,
    message: 'Resource created successfully'
  });
}

// Additional helper functions for the database service
declare module '@/lib/supabase' {
  interface DatabaseService {
    getResourcesCount(filters?: any): Promise<any>;
    getOrCreateTag(name: string): Promise<any>;
    createResourceTag(resourceId: number, tagId: number): Promise<any>;
  }
}