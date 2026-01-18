import { InvoiceRepository } from '../../domain/InvoiceRepository';
import { Invoice } from '../../domain/Invoice';
import { db } from '../postgres/db';

export class PostgresInvoiceRepository implements InvoiceRepository {
    async save(invoice: Invoice): Promise<void> {
        const query = `
            INSERT INTO invoices (
                id, cif_cliente, razon_social_cliente, direccion_fiscal_cliente,
                base_imponible, iva, total, estado, numero_factura, prefijo, secuencia,
                created_at, updated_at
            ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
            ON CONFLICT (id) DO UPDATE SET
                base_imponible = EXCLUDED.base_imponible,
                iva = EXCLUDED.iva,
                total = EXCLUDED.total,
                estado = EXCLUDED.estado,
                numero_factura = EXCLUDED.numero_factura,
                secuencia = EXCLUDED.secuencia,
                updated_at = EXCLUDED.updated_at
        `;
        const values = [
            invoice.id,
            invoice.cif_cliente,
            invoice.razon_social_cliente,
            invoice.direccion_fiscal_cliente,
            invoice.base_imponible,
            invoice.iva,
            invoice.total,
            invoice.estado,
            invoice.numero_factura,
            invoice.prefijo,
            invoice.secuencia,
            invoice.created_at,
            invoice.updated_at
        ];
        await db.query(query, values);
    }

    async findAll(): Promise<Invoice[]> {
        const query = 'SELECT * FROM invoices';
        const result = await db.query(query);
        return result.rows.map(this.mapToInvoice);
    }

    async findById(id: string): Promise<Invoice | null> {
        const query = 'SELECT * FROM invoices WHERE id = $1';
        const result = await db.query(query, [id]);
        if (result.rows.length === 0) return null;
        return this.mapToInvoice(result.rows[0]);
    }

    async delete(id: string): Promise<void> {
        const query = 'DELETE FROM invoices WHERE id = $1';
        await db.query(query, [id]);
    }

    async findLastByPrefix(prefix: string): Promise<Invoice | null> {
        const query = `
            SELECT * FROM invoices 
            WHERE prefijo = $1 AND secuencia IS NOT NULL 
            ORDER BY secuencia DESC 
            LIMIT 1
        `;
        const result = await db.query(query, [prefix]);
        if (result.rows.length === 0) return null;
        return this.mapToInvoice(result.rows[0]);
    }

    private mapToInvoice(row: any): Invoice {
        return {
            ...row,
            base_imponible: parseFloat(row.base_imponible),
            iva: parseFloat(row.iva),
            total: parseFloat(row.total),
            created_at: new Date(row.created_at).toISOString(),
            updated_at: new Date(row.updated_at).toISOString()
        };
    }
}
