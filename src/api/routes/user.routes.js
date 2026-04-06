import { Router } from 'express';
import { validate } from '../middleware/validate.js';

// Import tất cả validators và controllers liên quan đến User
import {
  userParamSchema,
  singleKeySchema,
  updateSettingsSchema,
} from '../validators/user.settings.schema.js';
import { createUserSchema } from '../validators/user.schema.js';
import { handleCreateUser } from '../controllers/user.controller.js';
import {
  handleGetAllSettings,
  handleUpdateSettings,
  handleGetSingleSetting,
  handleSetSingleSetting,
  handleDeleteSingleSetting,
} from '../controllers/user.settings.controller.js';

const router = Router();

// --- Các route này sẽ được gắn vào /api/v1/users ---

// POST /api/v1/users
router.post(
  '/', // Gốc của /users
  validate(createUserSchema),
  handleCreateUser
);

// GET /api/v1/users/settings
router.get(
  '/settings',
  validate(userParamSchema),
  handleGetAllSettings
);

// PATCH /api/v1/users/settings
router.patch(
  '/settings',
  validate(updateSettingsSchema),
  handleUpdateSettings
);

// GET /api/v1/users/settings/:key
router.get(
  '/settings/:key',
  validate(singleKeySchema),
  handleGetSingleSetting
);

// POST /api/v1/users/settings/:key
router.post(
  '/settings/:key',
  validate(singleKeySchema),
  handleSetSingleSetting
);

// DELETE /api/v1/users/settings/:key
router.delete(
  '/settings/:key',
  validate(singleKeySchema),
  handleDeleteSingleSetting
);

export default router;