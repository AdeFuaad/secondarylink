import express, { Request, Response } from 'express';
import cors from 'cors';
import {
  readFunds,
  getFundById,
  updateFund,
  deleteFund,
  type FundRecord,
} from './funds';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (_req: Request, res: Response) => {
  res.send('Funds API — use GET /api/funds');
});

app.get('/api/funds', (_req: Request, res: Response): void => {
  try {
    const funds = readFunds();
    res.json(funds);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to read funds',
    });
  }
});

app.get('/api/funds/:id', (req: Request, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id) || id < 0) {
    res.status(400).json({ error: 'Invalid ID' });
    return;
  }
  try {
    const fund = getFundById(id);
    if (!fund) {
      res.status(404).json({ error: 'Fund not found' });
      return;
    }
    res.json(fund);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to read fund',
    });
  }
});

app.patch('/api/funds/:id', (req: Request, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id) || id < 0) {
    res.status(400).json({ error: 'Invalid ID' });
    return;
  }
  const body = req.body;
  if (typeof body !== 'object' || body === null) {
    res.status(400).json({ error: 'Malformed request body' });
    return;
  }
  const updates = body as Partial<FundRecord>;
  try {
    const fund = updateFund(id, updates);
    if (!fund) {
      res.status(404).json({ error: 'Fund not found' });
      return;
    }
    res.json(fund);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to update fund',
    });
  }
});

app.delete('/api/funds/:id', (req: Request, res: Response): void => {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id) || id < 0) {
    res.status(400).json({ error: 'Invalid ID' });
    return;
  }
  try {
    const deleted = deleteFund(id);
    if (!deleted) {
      res.status(404).json({ error: 'Fund not found' });
      return;
    }
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to delete fund',
    });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
