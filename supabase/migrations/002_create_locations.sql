CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    address TEXT,
    place_name VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_locations_coords ON locations USING GIST (ll_to_earth(latitude, longitude));
CREATE INDEX idx_locations_user_id ON locations(user_id);
CREATE INDEX idx_locations_created_at ON locations(created_at DESC);

CREATE OR REPLACE FUNCTION get_active_baristas()
RETURNS TABLE (
    user_id UUID,
    full_name VARCHAR,
    avatar_url TEXT,
    experience_years INTEGER,
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    address TEXT,
    last_seen TIMESTAMP
) AS $$
BEGIN
    RETURN QUERY
    SELECT DISTINCT ON (u.id)
        u.id,
        u.full_name,
        u.avatar_url,
        u.experience_years,
        l.latitude,
        l.longitude,
        l.address,
        l.created_at as last_seen
    FROM users u
    JOIN locations l ON u.id = l.user_id
    WHERE u.is_active = true 
        AND u.role = 'barista'
        AND l.created_at > NOW() - INTERVAL '2 hours'
    ORDER BY u.id, l.created_at DESC;
END;
$$ LANGUAGE plpgsql;