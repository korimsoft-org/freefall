// A wrong option is the user's mistake, so it is told in one line instead of a stack trace.
export async function runCommand(main: () => Promise<void>): Promise<void> {
  try {
    await main();
  } catch (error: unknown) {
    process.stderr.write(
      `${error instanceof Error ? error.message : String(error)}\n`,
    );
    process.exitCode = 1;
  }
}
