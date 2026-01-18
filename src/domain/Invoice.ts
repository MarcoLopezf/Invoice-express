export interface Invoice {
    id: string;
    cif_cliente: string;
    razon_social_cliente: string;
    direccion_fiscal_cliente: string;
    base_imponible: number;
    iva: number;
    total: number;
    estado: 'BORRADOR' | 'DEFINITIVO';
    numero_factura: string | null;
    prefijo: string;
    secuencia: number | null;
    created_at: string;
    updated_at: string;
}
