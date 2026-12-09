import {runCommand} from './command.ts';

let written: string[];

beforeEach(() => {
  written = [];
  jest.spyOn(process.stderr, 'write').mockImplementation(text => {
    written.push(String(text));
    return true;
  });
});

afterEach(() => {
  jest.restoreAllMocks();
  process.exitCode = undefined;
});

describe('runCommand', () => {
  it('prints only the message of an error and fails the command', async () => {
    await runCommand(async () => {
      throw new Error('--topic is needed');
    });
    expect(written).toEqual(['--topic is needed\n']);
    expect(process.exitCode).toBe(1);
  });

  it('leaves a command that succeeds as it is', async () => {
    await runCommand(async () => {});
    expect(written).toEqual([]);
    expect(process.exitCode).toBeUndefined();
  });
});
