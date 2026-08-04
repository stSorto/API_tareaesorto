-- sql/init.sql
-- Estructura inicial de la base de datos "api_libros"
-- Ejecutar manualmente o mediante: npm run db:init

CREATE TABLE IF NOT EXISTS libros (
    id            SERIAL PRIMARY KEY,
    titulo        VARCHAR(200) NOT NULL,
    autor         VARCHAR(150) NOT NULL,
    anio_publicacion INTEGER,
    genero        VARCHAR(80),
    disponible    BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Datos de ejemplo (opcional)
INSERT INTO libros (titulo, autor, anio_publicacion, genero, disponible)
VALUES
    ('Cien años de soledad', 'Gabriel García Márquez', 1967, 'Realismo mágico', TRUE),
    ('El Principito', 'Antoine de Saint-Exupéry', 1943, 'Fábula', TRUE)
ON CONFLICT DO NOTHING;
