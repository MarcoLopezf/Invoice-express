import express, { Request, Response } from 'express';
import { InMemoryInvoiceRepository } from './persistence/repositories/InMemoryInvoiceRepository';
import { PostgresInvoiceRepository } from './persistence/repositories/PostgresInvoiceRepository';
import { createInvoiceRouter } from './transport/invoiceRouter';
import { requestLogger } from './transport/middleware/requestLogger';
import { authMiddleware } from './transport/middleware/authMiddleware';
import dotenv from 'dotenv';
import { InvoiceRepository } from './domain/InvoiceRepository';

dotenv.config();

const app = express();
const port = 3000;

app.use(express.json());
app.use(requestLogger);
app.use(authMiddleware);

// Dependency Injection
let invoiceRepository: InvoiceRepository;

if (process.env.DATABASE_URL && process.env.NODE_ENV !== 'test') {
    invoiceRepository = new PostgresInvoiceRepository();
    console.log('Using PostgresInvoiceRepository');
} else {
    invoiceRepository = new InMemoryInvoiceRepository();
    console.log('Using InMemoryInvoiceRepository');
}

const invoiceRouter = createInvoiceRouter(invoiceRepository);

app.use('/api/v1/invoices', invoiceRouter);

// Export repository for testing purposes if needed, though usually integration tests rely on API behavior.
// If tests need direct access to verify persistence state beyond API response:
export { invoiceRepository };

app.get('/', (req: Request, res: Response) => {
    res.send('hello world');
});

if (process.env.NODE_ENV !== 'test') {
    app.listen(port, () => {
        console.log(`Server is running on http://localhost:${port}`);
    });
}

export { app };
