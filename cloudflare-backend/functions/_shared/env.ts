export type RuntimeEnv = Record<string, string | undefined>;

let runtimeEnv: RuntimeEnv = {};

export function setRuntimeEnv(env: RuntimeEnv): void {
  runtimeEnv = env;
}

export function getEnv(name: string): string {
  return runtimeEnv[name] ?? "";
}
