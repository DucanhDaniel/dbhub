import { Router } from 'express';
import { validate } from '../middleware/validate.js';

// Import schema cho 'query'
import { queryDataSchema } from '../validators/data.schema.js';

// Import controller
import { handleQueryData, handleDeleteData, handleTruncateData } from '../controllers/data.controller.js';

const router = Router();

// GET /api/v1/data/query?sheetName=...
router.get(
  '/query',
  validate(queryDataSchema),
  handleQueryData
);

router.delete('/delete', handleDeleteData);
router.delete('/truncate', handleTruncateData);



export default router;