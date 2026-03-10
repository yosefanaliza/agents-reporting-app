declare module "async-csv" {
  export function parse(input: string, options?: Record<string, unknown>): Promise<unknown[]>;
  export function stringify(data: unknown[], options?: Record<string, unknown>): Promise<string>;
  export function generate(options?: Record<string, unknown>): Promise<string>;
  export function transform(data: unknown[], handler: (record: unknown) => unknown, options?: Record<string, unknown>): Promise<unknown[]>;
}
