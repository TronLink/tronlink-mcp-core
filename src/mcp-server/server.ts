import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import {
  getToolDefinitions,
  buildToolHandlersRecord,
  getToolPrefix,
} from './tools/definitions.js';
import { setToolRegistry } from './tools/batch.js';
import { getSessionManager, hasSessionManager } from './session-manager.js';
import { schemas, type SchemaName } from './schemas.js';
import type { McpResponse } from './types/responses.js';
import type { ToolDefinition } from './tools/definitions.js';

export interface McpServerConfig {
  name: string;
  version: string;
  onCleanup?: () => Promise<void>;
  logger?: (message: string) => void;
}

export interface McpServer {
  start(): Promise<void>;
  stop(): Promise<void>;
  getServer(): Server;
  getToolDefinitions(): ToolDefinition[];
  getToolPrefix(): string;
}

/**
 * Create a TronLink MCP server instance.
 *
 * @example
 * ```ts
 * import { createMcpServer, setSessionManager } from '@tronlink/mcp-core';
 *
 * // Set up your session manager implementation
 * setSessionManager(mySessionManager);
 *
 * // Create and start the server
 * const server = createMcpServer({
 *   name: 'TronLink MCP Server',
 *   version: '1.0.0',
 * });
 *
 * await server.start();
 * ```
 */
export function createMcpServer(config: McpServerConfig): McpServer {
  const logger = config.logger || console.error.bind(console);

  const server = new Server(
    {
      name: config.name,
      version: config.version,
    },
    {
      capabilities: {
        tools: {},
      },
    },
  );

  // Build tool definitions and handlers
  const toolDefs = getToolDefinitions();
  const handlersRecord = buildToolHandlersRecord();

  // Set tool registry for batch execution
  setToolRegistry(handlersRecord);

  // ── List tools handler ────────────────────────────
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: toolDefs.map((def) => ({
        name: def.name,
        description: def.description,
        inputSchema: def.inputSchema,
      })),
    };
  });

  // ── Call tool handler ─────────────────────────────
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    // Find the handler
    const handler = handlersRecord.get(name);
    if (!handler) {
      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({
              ok: false,
              error: {
                code: 'TL_INVALID_INPUT',
                message: `Unknown tool: ${name}`,
              },
              meta: {
                timestamp: new Date().toISOString(),
                durationMs: 0,
              },
            }),
          },
        ],
        isError: true,
      };
    }

    // Validate input
    const baseName = name.replace(`${getToolPrefix()}_`, '');
    const schema = schemas[baseName as SchemaName];

    if (schema) {
      const parseResult = schema.safeParse(args || {});
      if (!parseResult.success) {
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({
                ok: false,
                error: {
                  code: 'TL_INVALID_INPUT',
                  message: `Invalid input: ${parseResult.error.message}`,
                  details: {
                    issues: parseResult.error.issues,
                  },
                },
                meta: {
                  timestamp: new Date().toISOString(),
                  durationMs: 0,
                },
              }),
            },
          ],
          isError: true,
        };
      }
    }

    try {
      const response = (await handler(
        (args || {}) as Record<string, unknown>,
      )) as McpResponse<unknown>;

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(response),
          },
        ],
        isError: !response.ok,
      };
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      logger(`Tool ${name} error: ${errorMessage}`);

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({
              ok: false,
              error: {
                code: 'TL_INTERNAL_ERROR',
                message: errorMessage,
              },
              meta: {
                timestamp: new Date().toISOString(),
                durationMs: 0,
              },
            }),
          },
        ],
        isError: true,
      };
    }
  });

  // ── Signal handlers ───────────────────────────────
  let transport: StdioServerTransport | undefined;

  async function handleShutdown() {
    logger('Shutting down TronLink MCP server...');

    try {
      if (config.onCleanup) {
        await config.onCleanup();
      }

      if (hasSessionManager()) {
        try {
          await getSessionManager().cleanup();
        } catch {
          // Best effort cleanup
        }
      }

      await server.close();
    } catch (error) {
      logger(
        `Shutdown error: ${error instanceof Error ? error.message : 'unknown'}`,
      );
    }
  }

  process.on('SIGINT', () => {
    handleShutdown().then(() => process.exit(0));
  });
  process.on('SIGTERM', () => {
    handleShutdown().then(() => process.exit(0));
  });

  return {
    async start() {
      transport = new StdioServerTransport();
      await server.connect(transport);
      logger(`${config.name} v${config.version} started (stdio transport)`);
    },

    async stop() {
      await handleShutdown();
    },

    getServer() {
      return server;
    },

    getToolDefinitions() {
      return toolDefs;
    },

    getToolPrefix() {
      return getToolPrefix();
    },
  };
}
