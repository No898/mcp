import { getCustomFieldTypesTool } from "./get-custom-field-types.js";
import { getProjectCustomFieldsTool } from "./get-project-custom-fields.js";
import { createCustomFieldTool } from "./create-custom-field.js";
import { renameCustomFieldTool } from "./rename-custom-field.js";
import { deleteCustomFieldTool } from "./delete-custom-field.js";
import { restoreCustomFieldTool } from "./restore-custom-field.js";
import { setCustomFieldValueTool } from "./set-custom-field-value.js";
import { setCustomFieldEnumValueTool } from "./set-custom-field-enum-value.js";
import { deleteCustomFieldValueTool } from "./delete-custom-field-value.js";
import { getEnumOptionsTool } from "./get-enum-options.js";
import { createEnumOptionTool } from "./create-enum-option.js";
import { updateEnumOptionTool } from "./update-enum-option.js";
import { deleteEnumOptionTool } from "./delete-enum-option.js";

export const customFieldTools = [
  getCustomFieldTypesTool,
  getProjectCustomFieldsTool,
  createCustomFieldTool,
  renameCustomFieldTool,
  deleteCustomFieldTool,
  restoreCustomFieldTool,
  setCustomFieldValueTool,
  setCustomFieldEnumValueTool,
  deleteCustomFieldValueTool,
  getEnumOptionsTool,
  createEnumOptionTool,
  updateEnumOptionTool,
  deleteEnumOptionTool,
];

export {
  getCustomFieldTypesTool,
  getProjectCustomFieldsTool,
  createCustomFieldTool,
  renameCustomFieldTool,
  deleteCustomFieldTool,
  restoreCustomFieldTool,
  setCustomFieldValueTool,
  setCustomFieldEnumValueTool,
  deleteCustomFieldValueTool,
  getEnumOptionsTool,
  createEnumOptionTool,
  updateEnumOptionTool,
  deleteEnumOptionTool,
};
