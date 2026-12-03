    CREATE TABLE IF NOT EXISTS users(
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role VARCHAR(25) NOT NULL CHECK (role IN ('attendee', 'organizer')) DEFAULT  'attendee' ,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS events(
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(255) NOT NULL,
        date TIMESTAMPTZ NOT NULL,
        location VARCHAR(255) NOT NULL,
        total_seats INTEGER NOT NULL CHECK (total_seats > 0),
        available_seats INTEGER NOT NULL,
        price NUMERIC(10,2) NOT NULL CHECK(price >= 0),
        organizer_id UUID NOT NULL,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        -- relations

        FOREIGN KEY (organizer_id)
        REFERENCES users(id),

        CHECK(
            available_seats >= 0
            AND available_seats <= total_seats
        )
    );
CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL,
    attendee_id UUID NOT NULL,
    tickets_booked INTEGER NOT NULL
                            CHECK(tickets_booked >0),
    total_price REAL NOT NULL,
    status VARCHAR(25) NOT NULL CHECK (status IN ('confirmed', 'cancelled')) DEFAULT 'confirmed',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    -- relations

    FOREIGN KEY (event_id)
    REFERENCES events(id)
    ON DELETE CASCADE,

    FOREIGN KEY (attendee_id)
    REFERENCES users(id),

    CHECK(
        total_price >= 0
    )
);


 -- PGSQL FUNCTION

 CREATE OR REPLACE FUNCTION updated_at_funtion()
 RETURNS TRIGGER AS $$
 BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
 END;
 $$ LANGUAGE plpgsql;


-- PGSQL TRIGGER FOR FUNCTION EXECUTION

DROP TRIGGER IF EXISTS users_update_at ON users;
CREATE TRIGGER users_update_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION updated_at_funtion();

DROP TRIGGER IF EXISTS events_update_at ON events;
CREATE TRIGGER events_update_at
BEFORE UPDATE ON events
FOR EACH ROW
EXECUTE FUNCTION updated_at_funtion();

DROP TRIGGER IF EXISTS users_update_at ON bookings;
CREATE TRIGGER users_update_at
BEFORE UPDATE ON bookings
FOR EACH ROW
EXECUTE FUNCTION updated_at_funtion();
