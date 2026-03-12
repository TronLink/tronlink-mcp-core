import type { ZodType } from 'zod';

/**
 * Convert a Zod schema to a JSON Schema compatible with MCP tool input schemas.
 * This is a simplified converter for the subset of Zod types we use.
 */
export function zodToJsonSchema(schema: ZodType): Record<string, unknown> {
  return convertZodType(schema);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getDef(schema: ZodType): any {
  return (schema as any)._def;
}

function convertZodType(schema: ZodType): Record<string, unknown> {
  const def = getDef(schema);
  if (!def) return { type: 'object' };

  const typeName = def.typeName as string;

  switch (typeName) {
    case 'ZodObject':
      return convertZodObject(schema);
    case 'ZodString':
      return { type: 'string' };
    case 'ZodNumber':
      return { type: 'number' };
    case 'ZodBoolean':
      return { type: 'boolean' };
    case 'ZodEnum': {
      const values = def.values;
      return { type: 'string', enum: values };
    }
    case 'ZodArray': {
      const itemType = def.type;
      return {
        type: 'array',
        items: itemType ? convertZodType(itemType) : {},
      };
    }
    case 'ZodOptional': {
      const innerType = def.innerType;
      return convertZodType(innerType);
    }
    case 'ZodDefault': {
      const innerType = def.innerType;
      return convertZodType(innerType);
    }
    case 'ZodRecord':
      return { type: 'object', additionalProperties: true };
    case 'ZodUnknown':
      return {};
    default:
      return {};
  }
}

function convertZodObject(schema: ZodType): Record<string, unknown> {
  const shape = (schema as any).shape;
  const properties: Record<string, unknown> = {};
  const required: string[] = [];

  for (const [key, value] of Object.entries(shape)) {
    const zodValue = value as ZodType;
    const zodDef = getDef(zodValue);
    const isOptional =
      zodDef?.typeName === 'ZodOptional' ||
      zodDef?.typeName === 'ZodDefault';

    const prop = convertZodType(zodValue);

    // Add description
    if (zodDef?.description) {
      (prop as any).description = zodDef.description;
    }
    if (isOptional) {
      const innerDef = getDef(zodDef?.innerType);
      if (innerDef?.description) {
        (prop as any).description = innerDef.description;
      }
    }

    properties[key] = prop;

    if (!isOptional) {
      required.push(key);
    }
  }

  const result: Record<string, unknown> = {
    type: 'object',
    properties,
  };

  if (required.length > 0) {
    result.required = required;
  }

  return result;
}
