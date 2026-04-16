-- Migraciones para Ziba Nails - Production Deploy
-- Ejecutar en consola SQL de Neon

-- Tabla de historial de turnos (auditoría)
CREATE TABLE IF NOT EXISTS "appointment_history" (
    "id" SERIAL PRIMARY KEY,
    "appointment_id" INTEGER NOT NULL REFERENCES "appointments"("id"),
    "previous_status" VARCHAR(20),
    "new_status" VARCHAR(20) NOT NULL,
    "changed_by" INTEGER REFERENCES "users"("id"),
    "reason" TEXT,
    "created_at" TIMESTAMP DEFAULT NOW()
);

-- Tabla de slots bloqueados
CREATE TABLE IF NOT EXISTS "blocked_slots" (
    "id" SERIAL PRIMARY KEY,
    "date" DATE NOT NULL,
    "start_time" VARCHAR(5),
    "end_time" VARCHAR(5),
    "reason" TEXT,
    "is_full_day" BOOLEAN DEFAULT FALSE,
    "created_at" TIMESTAMP DEFAULT NOW(),
    "created_by" INTEGER REFERENCES "users"("id")
);

-- Alteraciones a tabla appointments (si no existen las columnas)
DO $$ 
BEGIN
    -- Agregar customer_id si no existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='appointments' AND column_name='customer_id') THEN
        ALTER TABLE "appointments" ADD COLUMN "customer_id" INTEGER REFERENCES "customers"("id");
    END IF;

    -- Agregar cancellation_reason si no existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='appointments' AND column_name='cancellation_reason') THEN
        ALTER TABLE "appointments" ADD COLUMN "cancellation_reason" TEXT;
    END IF;

    -- Agregar notes si no existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='appointments' AND column_name='notes') THEN
        ALTER TABLE "appointments" ADD COLUMN "notes" TEXT;
    END IF;

    -- Agregar confirmed_at si no existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='appointments' AND column_name='confirmed_at') THEN
        ALTER TABLE "appointments" ADD COLUMN "confirmed_at" TIMESTAMP;
    END IF;

    -- Agregar cancelled_at si no existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='appointments' AND column_name='cancelled_at') THEN
        ALTER TABLE "appointments" ADD COLUMN "cancelled_at" TIMESTAMP;
    END IF;

    -- Agregar completed_at si no existe
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name='appointments' AND column_name='completed_at') THEN
        ALTER TABLE "appointments" ADD COLUMN "completed_at" TIMESTAMP;
    END IF;

    -- Hacer status NOT NULL con default 'pendiente'
    ALTER TABLE "appointments" ALTER COLUMN "status" SET DEFAULT 'pendiente';
    ALTER TABLE "appointments" ALTER COLUMN "status" SET NOT NULL;
END $$;
