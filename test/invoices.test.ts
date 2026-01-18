import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/index';

describe('Invoices API', () => {
    let createdInvoiceId: string;

    const invoiceData = {
        cif_cliente: 'B12345678',
        razon_social_cliente: 'Empresa Cliente S.L.',
        direccion_fiscal_cliente: 'Calle Falsa 123, Madrid',
        base_imponible: 100.00,
        iva: 21.00,
        prefijo: 'BT'
    };

    describe('POST /api/v1/invoices', () => {
        it('should create a new invoice in BORRADOR state', async () => {
            const response = await request(app)
                .post('/api/v1/invoices')
                .set('Authorization', `Bearer ${process.env.API_TOKEN}`)
                .send(invoiceData);

            expect(response.status).toBe(201);
            expect(response.body).toHaveProperty('id');
            expect(response.body.estado).toBe('BORRADOR');
            expect(response.body.numero_factura).toBeNull();
            expect(response.body.cif_cliente).toBe(invoiceData.cif_cliente);
            createdInvoiceId = response.body.id;
        });

        it('should return 400 for missing required fields', async () => {
            const response = await request(app)
                .post('/api/v1/invoices')
                .set('Authorization', `Bearer ${process.env.API_TOKEN}`)
                .send({ cif_cliente: 'B12345678' });

            expect(response.status).toBe(400);
        });
    });

    describe('GET /api/v1/invoices/:id', () => {
        it('should retrieve a created invoice', async () => {
            const response = await request(app)
                .get(`/api/v1/invoices/${createdInvoiceId}`)
                .set('Authorization', 'Bearer SUPER_SECRET_TOKEN_123');

            expect(response.status).toBe(200);
            expect(response.body.id).toBe(createdInvoiceId);
        });

        it('should return 404 for non-existent invoice', async () => {
            const response = await request(app)
                .get('/api/v1/invoices/00000000-0000-0000-0000-000000000000')
                .set('Authorization', 'Bearer SUPER_SECRET_TOKEN_123');

            expect(response.status).toBe(404);
        });
    });

    describe('GET /api/v1/invoices', () => {
        it('should list all invoices', async () => {
            const res = await request(app)
                .get('/api/v1/invoices')
                .set('Authorization', 'Bearer SUPER_SECRET_TOKEN_123');
            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBeGreaterThan(0);
        });
    });

    describe('PUT /api/v1/invoices/:id', () => {
        it('should update a draft invoice', async () => {
            const updatedData = { ...invoiceData, base_imponible: 150.00 };
            const response = await request(app)
                .put(`/api/v1/invoices/${createdInvoiceId}`)
                .set('Authorization', `Bearer ${process.env.API_TOKEN}`)
                .send(updatedData);

            expect(response.status).toBe(200);
            expect(response.body.base_imponible).toBe(150.00);
        });
    });

    describe('PATCH /api/v1/invoices/:id/status', () => {
        it('should publish a draft invoice and assign a number', async () => {
            const response = await request(app)
                .patch(`/api/v1/invoices/${createdInvoiceId}/status`)
                .set('Authorization', `Bearer ${process.env.API_TOKEN}`)
                .send({ estado: 'DEFINITIVO' });

            expect(response.status).toBe(200);
            expect(response.body.estado).toBe('DEFINITIVO');
            expect(response.body.numero_factura).toMatch(/^BT\d+/);
        });

        it('should not allow updating a definitive invoice', async () => {
            const response = await request(app)
                .put(`/api/v1/invoices/${createdInvoiceId}`)
                .set('Authorization', `Bearer ${process.env.API_TOKEN}`)
                .send({ base_imponible: 200.00 });

            expect(response.status).toBe(409);
        });
    });

    describe('DELETE /api/v1/invoices/:id', () => {
        it('should not allow deleting a definitive invoice', async () => {
            const response = await request(app)
                .delete(`/api/v1/invoices/${createdInvoiceId}`)
                .set('Authorization', 'Bearer SUPER_SECRET_TOKEN_123');

            expect(response.status).toBe(409);
        });

        it('should allow deleting a draft invoice', async () => {
            // Create another draft invoice
            const res = await request(app)
                .post('/api/v1/invoices')
                .set('Authorization', `Bearer ${process.env.API_TOKEN}`)
                .send(invoiceData);

            const draftId = res.body.id;

            const response = await request(app)
                .delete(`/api/v1/invoices/${draftId}`)
                .set('Authorization', 'Bearer SUPER_SECRET_TOKEN_123');

            expect(response.status).toBe(204);
        });
    });
});
