-- CyberHub CTF Resource Management System - Supabase Database Schema
-- This file contains the complete database schema for migrating from JSON to PostgreSQL

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
CREATE TYPE difficulty_level AS ENUM ('Easy', 'Medium', 'Hard');
CREATE TYPE note_category AS ENUM ('general', 'resources', 'learning', 'ctf', 'writeup');

-- =====================================================
-- CATEGORIES TABLE (for CTF resources)
-- =====================================================
CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(50) NOT NULL UNIQUE,
    icon VARCHAR(50) DEFAULT 'fas fa-folder',
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- LEARNING CATEGORIES TABLE (for learning resources)
-- =====================================================
CREATE TABLE learning_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(50) NOT NULL UNIQUE,
    icon VARCHAR(50) DEFAULT 'fas fa-book',
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- TAGS TABLE (for resource tagging)
-- =====================================================
CREATE TABLE tags (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    color VARCHAR(7) DEFAULT '#6c757d', -- hex color code
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- RESOURCES TABLE (main CTF resources)
-- =====================================================
CREATE TABLE resources (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
    url TEXT,
    description TEXT,
    description_html TEXT,
    file_path VARCHAR(500),
    file_name VARCHAR(255),
    file_size BIGINT,
    date_added TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    date_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    added_by VARCHAR(100) DEFAULT 'Anonymous',
    rating DECIMAL(3,2) DEFAULT 0.0 CHECK (rating >= 0 AND rating <= 5),
    ratings_count INTEGER DEFAULT 0,
    views INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    metadata JSONB DEFAULT '{}' -- for additional flexible data
);

-- =====================================================
-- LEARNING RESOURCES TABLE
-- =====================================================
CREATE TABLE learning_resources (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    url TEXT,
    difficulty difficulty_level DEFAULT 'Medium',
    estimated_time INTEGER, -- in minutes
    prerequisites TEXT,
    date_added TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    date_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    added_by VARCHAR(100) DEFAULT 'Anonymous',
    views INTEGER DEFAULT 0,
    completed_by INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    metadata JSONB DEFAULT '{}'
);

-- =====================================================
-- NOTES TABLE
-- =====================================================
CREATE TABLE notes (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    category note_category DEFAULT 'general',
    completed BOOLEAN DEFAULT FALSE,
    created_date DATE DEFAULT CURRENT_DATE,
    due_date DATE,
    priority INTEGER DEFAULT 1 CHECK (priority >= 1 AND priority <= 5),
    tags TEXT[], -- array of tag names
    resource_id INTEGER REFERENCES resources(id) ON DELETE SET NULL,
    learning_resource_id INTEGER REFERENCES learning_resources(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- JUNCTION TABLES (Many-to-Many relationships)
-- =====================================================

-- Resource Tags (many-to-many)
CREATE TABLE resource_tags (
    resource_id INTEGER REFERENCES resources(id) ON DELETE CASCADE,
    tag_id INTEGER REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (resource_id, tag_id)
);

-- Learning Resource Categories (many-to-many)
CREATE TABLE learning_resource_categories (
    learning_resource_id INTEGER REFERENCES learning_resources(id) ON DELETE CASCADE,
    learning_category_id INTEGER REFERENCES learning_categories(id) ON DELETE CASCADE,
    PRIMARY KEY (learning_resource_id, learning_category_id)
);

-- =====================================================
-- USER INTERACTIONS TABLES (for future features)
-- =====================================================

-- Resource Ratings
CREATE TABLE resource_ratings (
    id SERIAL PRIMARY KEY,
    resource_id INTEGER REFERENCES resources(id) ON DELETE CASCADE,
    user_identifier VARCHAR(100) NOT NULL, -- IP or session ID for anonymous users
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(resource_id, user_identifier)
);

-- User Favorites
CREATE TABLE user_favorites (
    id SERIAL PRIMARY KEY,
    user_identifier VARCHAR(100) NOT NULL,
    resource_id INTEGER REFERENCES resources(id) ON DELETE CASCADE,
    learning_resource_id INTEGER REFERENCES learning_resources(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CHECK (
        (resource_id IS NOT NULL AND learning_resource_id IS NULL) OR
        (resource_id IS NULL AND learning_resource_id IS NOT NULL)
    )
);

-- =====================================================
-- INDEXES for Performance
-- =====================================================

-- Resources indexes
CREATE INDEX idx_resources_category ON resources(category_id);
CREATE INDEX idx_resources_rating ON resources(rating DESC);
CREATE INDEX idx_resources_views ON resources(views DESC);
CREATE INDEX idx_resources_date_added ON resources(date_added DESC);
CREATE INDEX idx_resources_active ON resources(is_active);
CREATE INDEX idx_resources_featured ON resources(is_featured);

-- Learning resources indexes
CREATE INDEX idx_learning_difficulty ON learning_resources(difficulty);
CREATE INDEX idx_learning_views ON learning_resources(views DESC);
CREATE INDEX idx_learning_date_added ON learning_resources(date_added DESC);
CREATE INDEX idx_learning_active ON learning_resources(is_active);

-- Notes indexes
CREATE INDEX idx_notes_category ON notes(category);
CREATE INDEX idx_notes_completed ON notes(completed);
CREATE INDEX idx_notes_due_date ON notes(due_date);
CREATE INDEX idx_notes_created_date ON notes(created_date DESC);

-- Tags indexes
CREATE INDEX idx_tags_usage ON tags(usage_count DESC);
CREATE INDEX idx_resource_tags_resource ON resource_tags(resource_id);
CREATE INDEX idx_resource_tags_tag ON resource_tags(tag_id);

-- Full-text search indexes
CREATE INDEX idx_resources_search ON resources USING gin(to_tsvector('english', name || ' ' || COALESCE(description, '')));
CREATE INDEX idx_learning_search ON learning_resources USING gin(to_tsvector('english', title || ' ' || description));
CREATE INDEX idx_notes_search ON notes USING gin(to_tsvector('english', title || ' ' || content));

-- =====================================================
-- FUNCTIONS AND TRIGGERS
-- =====================================================

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_learning_categories_updated_at BEFORE UPDATE ON learning_categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_resources_updated_at BEFORE UPDATE ON resources FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_learning_resources_updated_at BEFORE UPDATE ON learning_resources FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_notes_updated_at BEFORE UPDATE ON notes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to update tag usage count
CREATE OR REPLACE FUNCTION update_tag_usage_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE tags SET usage_count = usage_count + 1 WHERE id = NEW.tag_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE tags SET usage_count = usage_count - 1 WHERE id = OLD.tag_id;
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ language 'plpgsql';

-- Trigger for tag usage count
CREATE TRIGGER update_tag_usage_on_resource_tags
    AFTER INSERT OR DELETE ON resource_tags
    FOR EACH ROW EXECUTE FUNCTION update_tag_usage_count();

-- Function to update resource rating
CREATE OR REPLACE FUNCTION update_resource_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE resources
    SET
        rating = (SELECT AVG(rating)::DECIMAL(3,2) FROM resource_ratings WHERE resource_id = NEW.resource_id),
        ratings_count = (SELECT COUNT(*) FROM resource_ratings WHERE resource_id = NEW.resource_id)
    WHERE id = NEW.resource_id;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger for resource rating updates
CREATE TRIGGER update_resource_rating_trigger
    AFTER INSERT OR UPDATE OR DELETE ON resource_ratings
    FOR EACH ROW EXECUTE FUNCTION update_resource_rating();

-- =====================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================

-- Enable RLS on all tables (optional - for future user authentication)
-- ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE learning_categories ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE resources ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE learning_resources ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- For now, allow all operations (since we don't have user authentication yet)
-- You can uncomment and modify these when implementing user authentication

-- CREATE POLICY "Allow all operations on categories" ON categories FOR ALL USING (true);
-- CREATE POLICY "Allow all operations on learning_categories" ON learning_categories FOR ALL USING (true);
-- CREATE POLICY "Allow all operations on tags" ON tags FOR ALL USING (true);
-- CREATE POLICY "Allow all operations on resources" ON resources FOR ALL USING (true);
-- CREATE POLICY "Allow all operations on learning_resources" ON learning_resources FOR ALL USING (true);
-- CREATE POLICY "Allow all operations on notes" ON notes FOR ALL USING (true);

-- =====================================================
-- SAMPLE DATA INSERTION
-- =====================================================

-- Insert default categories
INSERT INTO categories (name, slug, icon, description) VALUES
('Web Exploitation', 'web', 'fas fa-globe', 'Web application security and exploitation techniques'),
('Cryptography', 'crypto', 'fas fa-key', 'Cryptographic challenges and cipher analysis'),
('Reverse Engineering', 'rev', 'fas fa-microchip', 'Binary analysis and reverse engineering'),
('Binary Exploitation', 'pwn', 'fas fa-bug', 'Buffer overflows and binary exploitation'),
('Forensics', 'forensics', 'fas fa-search', 'Digital forensics and evidence analysis'),
('Miscellaneous', 'misc', 'fas fa-puzzle-piece', 'Other CTF challenges and techniques');

-- Insert default learning categories
INSERT INTO learning_categories (name, slug, icon, description) VALUES
('Introduction to CTF', 'intro', 'fas fa-flag', 'Getting started with Capture The Flag competitions'),
('Web Security', 'web-security', 'fas fa-spider', 'Web application security fundamentals'),
('Cryptography Basics', 'crypto-basics', 'fas fa-lock', 'Introduction to cryptographic concepts'),
('Binary Analysis', 'binary', 'fas fa-microchip', 'Binary analysis and reverse engineering basics'),
('Forensics Techniques', 'forensics-tech', 'fas fa-search', 'Digital forensics methodologies'),
('OSINT', 'osint', 'fas fa-eye', 'Open Source Intelligence gathering');

-- Insert some common tags
INSERT INTO tags (name, color) VALUES
('SSTI', '#dc3545'),
('RCE', '#dc3545'),
('XSS', '#ffc107'),
('SQL Injection', '#fd7e14'),
('Buffer Overflow', '#6f42c1'),
('Cryptanalysis', '#20c997'),
('Steganography', '#0dcaf0'),
('Network Analysis', '#198754'),
('Memory Forensics', '#6c757d'),
('Web Exploitation', '#0d6efd');

-- =====================================================
-- VIEWS FOR COMMON QUERIES
-- =====================================================

-- View for resources with category and tag information
CREATE VIEW resources_with_details AS
SELECT
    r.*,
    c.name as category_name,
    c.icon as category_icon,
    ARRAY_AGG(t.name ORDER BY t.name) FILTER (WHERE t.name IS NOT NULL) as tag_names,
    ARRAY_AGG(t.color ORDER BY t.name) FILTER (WHERE t.color IS NOT NULL) as tag_colors
FROM resources r
LEFT JOIN categories c ON r.category_id = c.id
LEFT JOIN resource_tags rt ON r.id = rt.resource_id
LEFT JOIN tags t ON rt.tag_id = t.id
WHERE r.is_active = true
GROUP BY r.id, c.name, c.icon;

-- View for learning resources with category information
CREATE VIEW learning_resources_with_details AS
SELECT
    lr.*,
    ARRAY_AGG(lc.name ORDER BY lc.name) FILTER (WHERE lc.name IS NOT NULL) as category_names,
    ARRAY_AGG(lc.icon ORDER BY lc.name) FILTER (WHERE lc.icon IS NOT NULL) as category_icons
FROM learning_resources lr
LEFT JOIN learning_resource_categories lrc ON lr.id = lrc.learning_resource_id
LEFT JOIN learning_categories lc ON lrc.learning_category_id = lc.id
WHERE lr.is_active = true
GROUP BY lr.id;

-- View for popular tags
CREATE VIEW popular_tags AS
SELECT
    t.*,
    COUNT(rt.resource_id) as resource_count
FROM tags t
LEFT JOIN resource_tags rt ON t.id = rt.tag_id
GROUP BY t.id
ORDER BY resource_count DESC, t.usage_count DESC;

-- =====================================================
-- UTILITY FUNCTIONS
-- =====================================================

-- Function to search resources
CREATE OR REPLACE FUNCTION search_resources(search_term TEXT)
RETURNS TABLE (
    id INTEGER,
    name VARCHAR(200),
    category_name VARCHAR(100),
    description TEXT,
    rating DECIMAL(3,2),
    views INTEGER,
    rank REAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        r.id,
        r.name,
        c.name as category_name,
        r.description,
        r.rating,
        r.views,
        ts_rank(to_tsvector('english', r.name || ' ' || COALESCE(r.description, '')), plainto_tsquery('english', search_term)) as rank
    FROM resources r
    LEFT JOIN categories c ON r.category_id = c.id
    WHERE r.is_active = true
    AND to_tsvector('english', r.name || ' ' || COALESCE(r.description, '')) @@ plainto_tsquery('english', search_term)
    ORDER BY rank DESC, r.rating DESC, r.views DESC;
END;
$$ LANGUAGE plpgsql;

-- Function to get similar resources
CREATE OR REPLACE FUNCTION get_similar_resources(resource_id_param INTEGER, limit_count INTEGER DEFAULT 3)
RETURNS TABLE (
    id INTEGER,
    name VARCHAR(200),
    category_name VARCHAR(100),
    rating DECIMAL(3,2),
    views INTEGER,
    similarity_score REAL
) AS $$
BEGIN
    RETURN QUERY
    WITH resource_tags_cte AS (
        SELECT ARRAY_AGG(rt.tag_id) as tag_ids
        FROM resource_tags rt
        WHERE rt.resource_id = resource_id_param
    ),
    target_category AS (
        SELECT category_id
        FROM resources
        WHERE id = resource_id_param
    )
    SELECT
        r.id,
        r.name,
        c.name as category_name,
        r.rating,
        r.views,
        (
            CASE WHEN r.category_id = tc.category_id THEN 0.3 ELSE 0.0 END +
            CASE
                WHEN rtc.tag_ids IS NOT NULL AND array_length(rtc.tag_ids, 1) > 0 THEN
                    0.7 * (
                        array_length(
                            (SELECT ARRAY(SELECT unnest(rtc.tag_ids) INTERSECT SELECT unnest(ARRAY_AGG(rt2.tag_id)))),
                            1
                        )::REAL /
                        array_length(
                            (SELECT ARRAY(SELECT unnest(rtc.tag_ids) UNION SELECT unnest(ARRAY_AGG(rt2.tag_id)))),
                            1
                        )::REAL
                    )
                ELSE 0.0
            END
        ) as similarity_score
    FROM resources r
    LEFT JOIN categories c ON r.category_id = c.id
    LEFT JOIN resource_tags rt2 ON r.id = rt2.resource_id
    CROSS JOIN resource_tags_cte rtc
    CROSS JOIN target_category tc
    WHERE r.id != resource_id_param
    AND r.is_active = true
    GROUP BY r.id, r.name, c.name, r.rating, r.views, r.category_id, tc.category_id, rtc.tag_ids
    HAVING (
        CASE WHEN r.category_id = tc.category_id THEN 0.3 ELSE 0.0 END +
        CASE
            WHEN rtc.tag_ids IS NOT NULL AND array_length(rtc.tag_ids, 1) > 0 THEN
                0.7 * (
                    array_length(
                        (SELECT ARRAY(SELECT unnest(rtc.tag_ids) INTERSECT SELECT unnest(ARRAY_AGG(rt2.tag_id)))),
                        1
                    )::REAL /
                    array_length(
                        (SELECT ARRAY(SELECT unnest(rtc.tag_ids) UNION SELECT unnest(ARRAY_AGG(rt2.tag_id)))),
                        1
                    )::REAL
                )
            ELSE 0.0
        END
    ) > 0.2
    ORDER BY similarity_score DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- FINAL SETUP AND COMMENTS
-- =====================================================

-- Grant necessary permissions (adjust as needed for your Supabase setup)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO authenticated;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO authenticated;
-- GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

-- =====================================================
-- MIGRATION NOTES
-- =====================================================

/*
MIGRATION STEPS:

1. Run this SQL file in your Supabase SQL editor to create all tables and functions

2. Update your application to use Supabase client instead of JSON files:
   - Install supabase-py: pip install supabase
   - Add environment variables for Supabase URL and API key
   - Replace JSON file operations with database queries

3. Migrate existing data:
   - Export data from JSON files
   - Transform and insert into new database structure
   - Update any references to old data structure

4. Key changes in application code:
   - Replace load_resources() with database queries
   - Update category management to use database
   - Modify tag handling for many-to-many relationship
   - Update search and analytics functions

5. Benefits of this migration:
   - Better performance with indexes
   - ACID compliance and data integrity
   - Scalability for multiple users
   - Advanced search capabilities
   - Real-time features with Supabase
   - Automatic backups and replication

EXAMPLE QUERIES:

-- Get all resources with details
SELECT * FROM resources_with_details ORDER BY date_added DESC;

-- Search resources
SELECT * FROM search_resources('web exploitation');

-- Get popular tags
SELECT * FROM popular_tags LIMIT 10;

-- Get similar resources
SELECT * FROM get_similar_resources(1, 5);

-- Get resources by category
SELECT r.*, c.name as category_name
FROM resources r
JOIN categories c ON r.category_id = c.id
WHERE c.slug = 'web';

-- Get learning resources by difficulty
SELECT * FROM learning_resources_with_details
WHERE difficulty = 'Easy'
ORDER BY views DESC;

*/

-- End of schema file