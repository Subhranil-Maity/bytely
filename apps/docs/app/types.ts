export interface Parameter {
  name: string;
  in: "path" | "query" | "header";
  required?: boolean;
  schema?: {
    type: string;
    [key: string]: any;
  };
  description?: string;
}

export interface Endpoint {
  path: string;
  method: "get" | "post" | "put" | "delete" | "patch";
  summary?: string;
  description?: string;
  operationId?: string;
  parameters: Parameter[];
  requestBody?: {
    required?: boolean;
    content: {
      "application/json": {
        schema: {
          $ref?: string;
          type?: string;
          [key: string]: any;
        };
      };
    };
  };
  responses: {
    [statusCode: string]: {
      description: string;
      content?: {
        "application/json": {
          schema: {
            $ref?: string;
            type?: string;
            [key: string]: any;
          };
        };
      };
    };
  };
  tags?: string[];
}

export interface SwaggerDoc {
  openapi: string;
  info?: {
    title?: string;
    version?: string;
    description?: string;
  };
  paths: {
    [path: string]: {
      [method: string]: any;
    };
  };
  components?: {
    schemas?: {
      [name: string]: any;
    };
  };
}
