CREATE TABLE shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    shift_date DATE NOT NULL,
    check_in_time TIMESTAMP,
    check_out_time TIMESTAMP,
    location_address TEXT,
    location_latitude DOUBLE PRECISION,
    location_longitude DOUBLE PRECISION,
    status VARCHAR(20) DEFAULT 'checked_out' CHECK (status IN ('checked_in', 'checked_out')),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_shifts_user_id ON shifts(user_id);
CREATE INDEX idx_shifts_date ON shifts(shift_date);
CREATE INDEX idx_shifts_status ON shifts(status);

CREATE OR REPLACE FUNCTION check_in_shift(
    p_user_id UUID,
    p_address TEXT,
    p_latitude DOUBLE PRECISION,
    p_longitude DOUBLE PRECISION
)
RETURNS UUID AS $$
DECLARE
    v_shift_id UUID;
BEGIN
    -- Закрываем активную смену если есть
    UPDATE shifts 
    SET check_out_time = NOW(),
        status = 'checked_out'
    WHERE user_id = p_user_id 
        AND status = 'checked_in';
    
    INSERT INTO shifts (
        user_id, 
        shift_date, 
        check_in_time, 
        location_address,
        location_latitude,
        location_longitude,
        status
    ) VALUES (
        p_user_id,
        CURRENT_DATE,
        NOW(),
        p_address,
        p_latitude,
        p_longitude,
        'checked_in'
    ) RETURNING id INTO v_shift_id;
    
    INSERT INTO locations (user_id, latitude, longitude, address)
    VALUES (p_user_id, p_latitude, p_longitude, p_address);
    
    RETURN v_shift_id;
END;
$$ LANGUAGE plpgsql;