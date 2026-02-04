import { TIKTOK_SHOP_TEMPLATES_STRUCTURE } from './constants.js';

/**
 * Get template configuration by name
 * @param {string} name - Template name
 * @returns {Object|null} Template config or null if not found
 */
export function getTiktokShopTemplateConfigByName(name) {
  for (const group of TIKTOK_SHOP_TEMPLATES_STRUCTURE) {
    if (group.templates && Array.isArray(group.templates)) {
      const found = group.templates.find(t => t.name === name);
      if (found) return found.config;
    }
  }
  return null;
}

/**
 * Get all template names grouped by category
 * @returns {Array} Array of {groupName, templates: [{name, type}]}
 */
export function getAllTiktokShopTemplates() {
  return TIKTOK_SHOP_TEMPLATES_STRUCTURE.map(group => ({
    groupName: group.groupName,
    templates: group.templates.map(t => ({
      name: t.name,
      type: t.config.type
    }))
  }));
}

/**
 * Validate template exists
 * @param {string} templateName - Template name to validate
 * @throws {Error} If template not found
 */
export function validateTemplateExists(templateName) {
  const config = getTiktokShopTemplateConfigByName(templateName);
  if (!config) {
    throw new Error(`Template không hợp lệ: "${templateName}"`);
  }
  return config;
}
