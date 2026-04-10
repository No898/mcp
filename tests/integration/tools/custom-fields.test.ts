import { describe, it, expect, beforeEach } from "vitest";
import { FreeloHttpClient } from "../../../src/client/http-client.js";
import {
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
} from "../../../src/tools/custom-fields/index.js";

const TEST_UUID = "00000000-0000-0000-0000-000000000001";
const TEST_UUID_2 = "00000000-0000-0000-0000-000000000002";

describe("Custom Field Tools Integration", () => {
  let client: FreeloHttpClient;

  beforeEach(() => {
    client = FreeloHttpClient.fromBasicAuth("test@example.com", "test-api-key", "TestAgent/1.0", "https://api.freelo.io/v1");
  });

  describe("get_custom_field_types", () => {
    it("returns available field types", async () => {
      const result = await getCustomFieldTypesTool.handler({}, client);
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(4);
      expect(result[0]).toHaveProperty("id");
      expect(result[0]).toHaveProperty("name");
    });
  });

  describe("get_project_custom_fields", () => {
    it("returns custom fields for a project", async () => {
      const result = await getProjectCustomFieldsTool.handler({ project_id: 1 }, client);
      expect(result).toBeInstanceOf(Array);
      expect(result[0]).toHaveProperty("uuid");
      expect(result[0]).toHaveProperty("name");
      expect(result[0]).toHaveProperty("type");
    });
  });

  describe("create_custom_field", () => {
    it("creates a new custom field", async () => {
      const result = await createCustomFieldTool.handler(
        { project_id: 1, name: "Status", type: "enum" },
        client
      );
      expect(result).toHaveProperty("uuid");
      expect(result).toHaveProperty("name", "Status");
      expect(result).toHaveProperty("type", "enum");
    });
  });

  describe("rename_custom_field", () => {
    it("renames an existing custom field", async () => {
      const result = await renameCustomFieldTool.handler(
        { custom_field_uuid: TEST_UUID, name: "New Name" },
        client
      );
      expect(result).toHaveProperty("uuid");
      expect(result).toHaveProperty("name", "New Name");
    });
  });

  describe("delete_custom_field", () => {
    it("deletes a custom field", async () => {
      const result = await deleteCustomFieldTool.handler(
        { custom_field_uuid: TEST_UUID },
        client
      );
      expect(result).toHaveProperty("success", true);
      expect(result).toHaveProperty("message");
    });
  });

  describe("restore_custom_field", () => {
    it("restores a deleted custom field", async () => {
      const result = await restoreCustomFieldTool.handler(
        { custom_field_uuid: TEST_UUID },
        client
      );
      expect(result).toHaveProperty("uuid");
      expect(result).toHaveProperty("name");
    });
  });

  describe("set_custom_field_value", () => {
    it("sets a value on a task", async () => {
      const result = await setCustomFieldValueTool.handler(
        { custom_field_uuid: TEST_UUID, task_id: 1, value: "High" },
        client
      );
      expect(result).toHaveProperty("custom_field_uuid", TEST_UUID);
      expect(result).toHaveProperty("task_id", 1);
      expect(result).toHaveProperty("value", "High");
    });
  });

  describe("set_custom_field_enum_value", () => {
    it("sets an enum value on a task", async () => {
      const result = await setCustomFieldEnumValueTool.handler(
        { custom_field_uuid: TEST_UUID, task_id: 1, enum_option_uuid: TEST_UUID_2 },
        client
      );
      expect(result).toHaveProperty("custom_field_uuid", TEST_UUID);
      expect(result).toHaveProperty("task_id", 1);
      expect(result).toHaveProperty("enum_option_uuid", TEST_UUID_2);
    });
  });

  describe("delete_custom_field_value", () => {
    it("deletes a custom field value", async () => {
      const result = await deleteCustomFieldValueTool.handler(
        { value_uuid: TEST_UUID },
        client
      );
      expect(result).toHaveProperty("success", true);
      expect(result).toHaveProperty("message");
    });
  });

  describe("get_enum_options", () => {
    it("returns enum options for a custom field", async () => {
      const result = await getEnumOptionsTool.handler(
        { custom_field_uuid: TEST_UUID },
        client
      );
      expect(result).toBeInstanceOf(Array);
      expect(result).toHaveLength(2);
      expect(result[0]).toHaveProperty("uuid");
      expect(result[0]).toHaveProperty("value");
    });
  });

  describe("create_enum_option", () => {
    it("creates a new enum option", async () => {
      const result = await createEnumOptionTool.handler(
        { custom_field_uuid: TEST_UUID, value: "Option C" },
        client
      );
      expect(result).toHaveProperty("uuid");
      expect(result).toHaveProperty("value", "Option C");
    });
  });

  describe("update_enum_option", () => {
    it("updates an enum option", async () => {
      const result = await updateEnumOptionTool.handler(
        { enum_option_uuid: TEST_UUID, name: "Updated Option", color: "#0000ff" },
        client
      );
      expect(result).toHaveProperty("uuid");
      expect(result).toHaveProperty("value", "Updated Option");
      expect(result).toHaveProperty("color", "#0000ff");
    });
  });

  describe("delete_enum_option", () => {
    it("deletes an enum option", async () => {
      const result = await deleteEnumOptionTool.handler(
        { enum_option_uuid: TEST_UUID },
        client
      );
      expect(result).toHaveProperty("success", true);
      expect(result).toHaveProperty("message");
    });
  });
});
