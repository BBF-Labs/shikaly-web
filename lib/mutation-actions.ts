import { toast } from "sonner";

import { getErrorMessage } from "@/lib/errors";

interface IMutationLike<TVariables, TResult> {
  mutateAsync: (variables: TVariables) => Promise<TResult>;
}

interface IRunWithToastOptions<TResult> {
  success: string | ((result: TResult) => string);
  error: string | ((error: unknown) => string);
}

function responseMessage(result: unknown): string | undefined {
  if (!result || typeof result !== "object" || !("message" in result)) return undefined;
  if (typeof result.message === "string" && result.message.trim()) {
    if (/^(ok|success)$/i.test(result.message.trim())) return undefined;
    return result.message;
  }
  return undefined;
}

/** Runs a mutation with the project's standard success/error toast contract. */
export async function runWithToast<TVariables, TResult>(
  mutation: IMutationLike<TVariables, TResult>,
  variables: TVariables,
  options: IRunWithToastOptions<TResult>,
): Promise<boolean> {
  try {
    const result = await mutation.mutateAsync(variables);
    const fallback =
      typeof options.success === "function" ? options.success(result) : options.success;
    toast.success(responseMessage(result) ?? fallback);
    return true;
  } catch (error) {
    const fallback = typeof options.error === "function" ? options.error(error) : options.error;
    toast.error(getErrorMessage(error, fallback));
    return false;
  }
}
