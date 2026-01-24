import { getFilesTool } from "./get-files.js";
import { uploadFileTool } from "./upload-file.js";
import { downloadFileTool } from "./download-file.js";

export const fileTools = [getFilesTool, uploadFileTool, downloadFileTool];

export { getFilesTool, uploadFileTool, downloadFileTool };
