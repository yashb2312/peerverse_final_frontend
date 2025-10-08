const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function initializeDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('🔗 Connected to Neon database');
    
    // Create users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL CHECK (role IN ('mentor', 'mentee')),
        is_verified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ Users table created/verified');

    // Create OTP codes table
    await client.query(`
      CREATE TABLE IF NOT EXISTS otp_codes (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) NOT NULL,
        otp_code VARCHAR(6) NOT NULL,
        purpose VARCHAR(50) NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        is_used BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ OTP codes table created/verified');

    // Create mentor profiles table
    await client.query(`
      CREATE TABLE IF NOT EXISTS mentor_profiles (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) UNIQUE,
        name VARCHAR(255),
        profile_picture TEXT,
        bio TEXT,
        education JSONB DEFAULT '[]',
        skills JSONB DEFAULT '[]',
        background JSONB DEFAULT '[]',
        interests JSONB DEFAULT '[]',
        languages JSONB DEFAULT '[]',
        availability JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ Mentor profiles table created/verified');

    // Create mentee profiles table
    await client.query(`
      CREATE TABLE IF NOT EXISTS mentee_profiles (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) UNIQUE,
        name VARCHAR(255),
        profile_picture TEXT,
        bio TEXT,
        interests JSONB DEFAULT '[]',
        skills JSONB DEFAULT '[]',
        education JSONB DEFAULT '[]',
        goals TEXT,
        location VARCHAR(255),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ Mentee profiles table created/verified');

    // Create blogs table
    await client.query(`
      CREATE TABLE IF NOT EXISTS blogs (
        id SERIAL PRIMARY KEY,
        mentor_id INTEGER NOT NULL REFERENCES users(id),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        content TEXT NOT NULL,
        category VARCHAR(100),
        tags JSONB DEFAULT '[]',
        images JSONB DEFAULT '[]',
        likes_count INTEGER DEFAULT 0,
        comments_count INTEGER DEFAULT 0,
        is_published BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ Blogs table created/verified');

    // Create blog likes table
    await client.query(`
      CREATE TABLE IF NOT EXISTS blog_likes (
        id SERIAL PRIMARY KEY,
        blog_id INTEGER NOT NULL REFERENCES blogs(id) ON DELETE CASCADE,
        mentee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(blog_id, mentee_id)
      );
    `);
    console.log('✅ Blog likes table created/verified');

    // Create blog comments table
    await client.query(`
      CREATE TABLE IF NOT EXISTS blog_comments (
        id SERIAL PRIMARY KEY,
        blog_id INTEGER NOT NULL REFERENCES blogs(id) ON DELETE CASCADE,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        parent_comment_id INTEGER REFERENCES blog_comments(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ Blog comments table created/verified');

    // Create notifications table
    await client.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        type VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        related_id INTEGER,
        related_type VARCHAR(50),
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ Notifications table created/verified');

    // Create video calls table
    await client.query(`
      CREATE TABLE IF NOT EXISTS video_calls (
        id SERIAL PRIMARY KEY,
        mentee_id INTEGER NOT NULL REFERENCES users(id),
        mentor_id INTEGER NOT NULL REFERENCES users(id),
        channel_name VARCHAR(255),
        webrtc_session_id VARCHAR(255),
        status VARCHAR(50) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT NOW(),
        accepted_at TIMESTAMP,
        started_at TIMESTAMP,
        ended_at TIMESTAMP,
        duration_minutes INTEGER,
        CONSTRAINT valid_status CHECK (status IN ('pending', 'accepted', 'rejected', 'active', 'completed', 'cancelled'))
      );
    `);
    console.log('✅ Video calls table created/verified');

    // Create webrtc sessions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS webrtc_sessions (
        id SERIAL PRIMARY KEY,
        call_id INTEGER NOT NULL REFERENCES video_calls(id),
        offer_data JSONB,
        answer_data JSONB,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ WebRTC sessions table created/verified');

    // Create mentee favorites table
    await client.query(`
      CREATE TABLE IF NOT EXISTS mentee_favorites (
        id SERIAL PRIMARY KEY,
        mentee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        mentor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(mentee_id, mentor_id)
      );
    `);
    console.log('✅ Mentee favorites table created/verified');

    // Create communities table
    await client.query(`
      CREATE TABLE IF NOT EXISTS communities (
        id SERIAL PRIMARY KEY,
        mentor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        interest_category VARCHAR(100),
        member_count INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ Communities table created/verified');

    // Create community members table
    await client.query(`
      CREATE TABLE IF NOT EXISTS community_members (
        id SERIAL PRIMARY KEY,
        community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
        mentee_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        joined_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(community_id, mentee_id)
      );
    `);
    console.log('✅ Community members table created/verified');

    // Create community posts table
    await client.query(`
      CREATE TABLE IF NOT EXISTS community_posts (
        id SERIAL PRIMARY KEY,
        community_id INTEGER NOT NULL REFERENCES communities(id) ON DELETE CASCADE,
        mentor_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        content TEXT,
        file_url TEXT,
        file_name VARCHAR(255),
        file_type VARCHAR(50),
        file_size INTEGER,
        post_type VARCHAR(20) DEFAULT 'text',
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ Community posts table created/verified');

    // Create community post reactions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS community_post_reactions (
        id SERIAL PRIMARY KEY,
        post_id INTEGER NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        reaction_type VARCHAR(20) DEFAULT 'like',
        created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(post_id, user_id)
      );
    `);
    console.log('✅ Community post reactions table created/verified');

    // Create mentor earnings table
    await client.query(`
      CREATE TABLE IF NOT EXISTS mentor_earnings (
        id SERIAL PRIMARY KEY,
        mentor_id INTEGER NOT NULL REFERENCES users(id),
        session_id INTEGER REFERENCES video_calls(id),
        amount DECIMAL(10,2) NOT NULL DEFAULT 0,
        type VARCHAR(50) DEFAULT 'session',
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ Mentor earnings table created/verified');

    // Create session feedback table
    await client.query(`
      CREATE TABLE IF NOT EXISTS session_feedback (
        id SERIAL PRIMARY KEY,
        session_id INTEGER NOT NULL REFERENCES video_calls(id),
        mentee_id INTEGER NOT NULL REFERENCES users(id),
        mentor_id INTEGER NOT NULL REFERENCES users(id),
        rating INTEGER CHECK (rating >= 1 AND rating <= 5),
        feedback TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('✅ Session feedback table created/verified');

    // Create indexes for better performance
    await client.query(`
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
      CREATE INDEX IF NOT EXISTS idx_mentor_profiles_user_id ON mentor_profiles(user_id);
      CREATE INDEX IF NOT EXISTS idx_mentee_profiles_user_id ON mentee_profiles(user_id);
      CREATE INDEX IF NOT EXISTS idx_blogs_mentor_id ON blogs(mentor_id);
      CREATE INDEX IF NOT EXISTS idx_blog_likes_blog_id ON blog_likes(blog_id);
      CREATE INDEX IF NOT EXISTS idx_blog_comments_blog_id ON blog_comments(blog_id);
      CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
      CREATE INDEX IF NOT EXISTS idx_video_calls_mentor_id ON video_calls(mentor_id);
      CREATE INDEX IF NOT EXISTS idx_video_calls_mentee_id ON video_calls(mentee_id);
      CREATE INDEX IF NOT EXISTS idx_mentee_favorites_mentee_id ON mentee_favorites(mentee_id);
      CREATE INDEX IF NOT EXISTS idx_communities_mentor_id ON communities(mentor_id);
      CREATE INDEX IF NOT EXISTS idx_community_members_community_id ON community_members(community_id);
      CREATE INDEX IF NOT EXISTS idx_community_posts_community_id ON community_posts(community_id);
    `);
    console.log('✅ Database indexes created/verified');

    console.log('🎉 Neon database initialization completed successfully!');
    
  } catch (error) {
    console.error('❌ Database initialization error:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Run initialization
initializeDatabase()
  .then(() => {
    console.log('✅ Database setup complete');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  });