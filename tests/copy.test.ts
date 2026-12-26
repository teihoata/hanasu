import { beforeEach, expect, test, vi } from 'vitest';
import { shareCopy } from '../src/web/game/copy.js';

const device = vi.hoisted(() => ({ platform: 'android', files: new Map<string, string>(), share: vi.fn() }));
vi.mock('@capacitor/core', () => ({ Capacitor: { getPlatform: () => device.platform } }));
vi.mock('@capacitor/share', () => ({ Share: { share: device.share } }));
vi.mock('@capacitor/filesystem', () => ({
  Directory: { Cache: 'CACHE' },
  Encoding: { UTF8: 'utf8' },
  Filesystem: {
    writeFile: async ({ path, data }: { path: string; data: string }) => (device.files.set(path, data), { uri: `file:///cache/${path}` }),
    appendFile: async ({ path, data }: { path: string; data: string }) => void device.files.set(path, device.files.get(path) + data),
    rmdir: async () => device.files.clear(),
  },
}));

beforeEach(() => {
  device.platform = 'android';
  device.files.clear();
  device.share.mockReset().mockResolvedValue({});
});

test('the whole copy is written, then handed to the share sheet as a file', async () => {
  expect(await shareCopy('hanasu.json', ['{"a":[', '1', ',2', ']}'])).toBe(true);
  expect(device.share).toHaveBeenCalledWith({ title: 'My Hanasu progress', files: ['file:///cache/copies/hanasu.json'] });
  // Android: the app she picked may still be reading it.
  expect([...device.files]).toEqual([['copies/hanasu.json', '{"a":[1,2]}']]);
});

test('the next save leaves only its own file', async () => {
  await shareCopy('old.json', ['{}']);
  await shareCopy('new.json', ['{}']);
  expect([...device.files.keys()]).toEqual(['copies/new.json']);
});

test('an iPhone keeps nothing afterwards, whether she saved or not', async () => {
  device.platform = 'ios';
  await shareCopy('hanasu.json', ['{}']);
  expect(device.files.size).toBe(0);
  device.share.mockRejectedValue(new Error('Share canceled'));
  expect(await shareCopy('hanasu.json', ['{}'])).toBe(false);
  expect(device.files.size).toBe(0);
});

test('a share that really fails is reported', async () => {
  device.share.mockRejectedValue(new Error('Error sharing item'));
  await expect(shareCopy('hanasu.json', ['{}'])).rejects.toThrow('Error sharing item');
});
