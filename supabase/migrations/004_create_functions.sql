CREATE OR REPLACE FUNCTION get_daily_baristas_report(p_date DATE DEFAULT CURRENT_DATE)
RETURNS TABLE (
    user_id UUID,
    full_name VARCHAR,
    phone VARCHAR,
    avatar_url TEXT,
    check_in_time TIMESTAMP,
    check_out_time TIMESTAMP,
    location_address TEXT,
    shift_duration INTERVAL
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        u.id,
        u.full_name,
        u.phone,
        u.avatar_url,
        s.check_in_time,
        s.check_out_time,
        s.location_address,
        s.check_out_time - s.check_in_time as shift_duration
    FROM shifts s
    JOIN users u ON u.id = s.user_id
    WHERE s.shift_date = p_date
        AND u.role = 'barista'
    ORDER BY s.check_in_time DESC;
END;
$$ LANGUAGE plpgsql;