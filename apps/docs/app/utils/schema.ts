import { SwaggerDoc } from "../types";

export const resolveSchema = (schema: any, doc: SwaggerDoc | null): any => {
  if (!schema) return null;
  if (schema.$ref) {
    const refName = schema.$ref.replace("#/components/schemas/", "");
    return doc?.components?.schemas?.[refName] || null;
  }
  return schema;
};

export const generateMockJson = (schema: any, doc: SwaggerDoc): string => {
  const resolved = resolveSchema(schema, doc);
  if (!resolved) return "";

  if (resolved.type === "object") {
    const obj: any = {};
    const requiredFields = resolved.required || [];
    Object.entries(resolved.properties || {}).forEach(([key, val]) => {
      const prop = val as any;
      const isRequired = requiredFields.includes(key);
      const isNullable = prop.nullable === true;
      
      if (!isRequired || isNullable) {
        return;
      }

      if (prop.$ref) {
        const nested = doc?.components?.schemas?.[prop.$ref.replace("#/components/schemas/", "")];
        obj[key] = nested?.type === "array" ? [] : {};
      } else if (prop.type === "string") {
        if (prop.format === "date-time") {
          obj[key] = new Date().toISOString();
        } else {
          obj[key] = prop.example || "";
        }
      } else if (prop.type === "number" || prop.type === "integer") {
        obj[key] = prop.example || 0;
      } else if (prop.type === "boolean") {
        obj[key] = prop.example || false;
      } else if (prop.type === "array") {
        obj[key] = [];
      } else {
        obj[key] = null;
      }
    });
    return JSON.stringify(obj, null, 2);
  }
  return "";
};

export const getMethodBadgeVariant = (method: string) => {
  switch (method.toLowerCase()) {
    case "get":
      return "accent" as const;
    case "post":
      return "success" as const;
    case "put":
      return "warning" as const;
    case "delete":
      return "danger" as const;
    default:
      return "default" as const;
  }
};
