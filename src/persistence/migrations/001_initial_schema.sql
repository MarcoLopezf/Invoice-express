CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY,
    cif_cliente VARCHAR(20) NOT NULL,
    razon_social_cliente VARCHAR(255) NOT NULL,
    direccion_fiscal_cliente TEXT NOT NULL,
    base_imponible NUMERIC(15, 2) NOT NULL,
    iva NUMERIC(15, 2) NOT NULL,
    total NUMERIC(15, 2) NOT NULL,
    estado VARCHAR(20) CHECK (estado IN ('BORRADOR', 'DEFINITIVO')) NOT NULL,
    numero_factura VARCHAR(50),
    prefijo VARCHAR(10) NOT NULL,
    secuencia INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
