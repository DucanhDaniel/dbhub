import prisma from '../../db/client.js';

/**
 * Set a single user setting with optimistic locking
 * Retries automatically if version conflict detected
 * @param {string} userId - User ID
 * @param {string} key - Setting key
 * @param {*} value - Setting value
 * @param {number} maxRetries - Maximum retry attempts
 * @returns {Promise<Object>} Updated settings
 */
async function setUserSetting(userId, key, value, maxRetries = 5) {
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      // 1. Read current settings AND version
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { settings: true, version: true }
      });

      if (!user) {
        throw new Error(`User not found: ${userId}`);
      }

      const currentVersion = user.version;
      const currentSettings = user.settings || {};

      // 2. Update value in memory
      const updatedSettings = { ...currentSettings, [key]: value };

      // 3. Conditional update: only if version hasn't changed
      const result = await prisma.user.updateMany({
        where: {
          id: userId,
          version: currentVersion  // CRITICAL: version check
        },
        data: {
          settings: updatedSettings,
          version: { increment: 1 }  // Increment version
        }
      });

      // 4. Check if update succeeded
      if (result.count === 0) {
        // Version mismatch → someone else updated → retry
        attempt++;
        const backoffMs = 50 * Math.pow(2, attempt); // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, backoffMs));
        continue;
      }

      // Success!
      return updatedSettings;

    } catch (error) {
      if (attempt >= maxRetries - 1) {
        throw new Error(`Failed to set user setting after ${maxRetries} retries: ${error.message}`);
      }
      attempt++;
    }
  }

  throw new Error(`Failed to set user setting after ${maxRetries} retries`);
}

async function getUserSetting(userId, key) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { settings: true },
  });
  return user?.settings?.[key] || null;
}

/**
 * Lấy toàn bộ đối tượng settings của user
 */
async function getAllUserSettings(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { settings: true },
  });
  return user?.settings || {};
}

/**
 * Update (merge) multiple settings at once with optimistic locking
 * Retries automatically if version conflict detected
 * @param {string} userId - User ID
 * @param {object} newSettings - Object containing key/value pairs to update
 * @param {number} maxRetries - Maximum retry attempts
 * @returns {Promise<Object>} Updated settings
 */
async function updateUserSettings(userId, newSettings, maxRetries = 5) {
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      // 1. Read current settings AND version
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { settings: true, version: true }
      });

      if (!user) {
        throw new Error(`User not found: ${userId}`);
      }

      const currentVersion = user.version;
      const currentSettings = user?.settings || {};

      // 2. Merge with new settings (newSettings overrides currentSettings)
      const updatedSettings = { ...currentSettings, ...newSettings };

      // 3. Conditional update: only if version hasn't changed
      const result = await prisma.user.updateMany({
        where: {
          id: userId,
          version: currentVersion  // CRITICAL: version check
        },
        data: {
          settings: updatedSettings,
          version: { increment: 1 }  // Increment version
        }
      });

      // 4. Check if update succeeded
      if (result.count === 0) {
        // Version mismatch → someone else updated → retry
        attempt++;
        const backoffMs = 50 * Math.pow(2, attempt); // Exponential backoff
        await new Promise(resolve => setTimeout(resolve, backoffMs));
        continue;
      }

      // Success!
      return updatedSettings;

    } catch (error) {
      if (attempt >= maxRetries - 1) {
        throw new Error(`Failed to update user settings after ${maxRetries} retries: ${error.message}`);
      }
      attempt++;
    }
  }

  throw new Error(`Failed to update user settings after ${maxRetries} retries`);
}

/**
 * Delete a single user setting with optimistic locking
 * @param {string} userId - User ID
 * @param {string} key - Setting key to delete
 * @param {number} maxRetries - Maximum retry attempts
 * @returns {Promise<Object>} Updated settings
 */
async function deleteUserSetting(userId, key, maxRetries = 5) {
  let attempt = 0;

  while (attempt < maxRetries) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { settings: true, version: true }
      });

      if (!user) {
        throw new Error(`User not found: ${userId}`);
      }

      const currentVersion = user.version;
      const currentSettings = user.settings || {};

      // Property skip if key not exist
      if (!(key in currentSettings)) {
         return currentSettings;
      }

      // Delete the key
      const updatedSettings = { ...currentSettings };
      delete updatedSettings[key];

      const result = await prisma.user.updateMany({
        where: {
          id: userId,
          version: currentVersion
        },
        data: {
          settings: updatedSettings,
          version: { increment: 1 }
        }
      });

      if (result.count === 0) {
        attempt++;
        const backoffMs = 50 * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, backoffMs));
        continue;
      }

      return updatedSettings;

    } catch (error) {
      if (attempt >= maxRetries - 1) {
        throw new Error(`Failed to delete user setting after ${maxRetries} retries: ${error.message}`);
      }
      attempt++;
    }
  }

  throw new Error(`Failed to delete user setting after ${maxRetries} retries`);
}


// Export tất cả các hàm
export const userPropertiesService = {
  setUserSetting,
  getUserSetting,
  getAllUserSettings,
  updateUserSettings,
  deleteUserSetting
};