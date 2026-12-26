/**
 * Saving a copy from the apps. Their web view can't be relied on to share or download a made file
 * (Android's can do neither), so it is written to the cache and handed to the phone's share sheet.
 */
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';

const FOLDER = 'copies';
const directory = Directory.Cache;

/** Deletes what the last save left in the cache. */
export const clearCopies = () => Filesystem.rmdir({ path: FOLDER, directory, recursive: true }).catch(() => {});

/** True once handed on, false if she closed the sheet. Throws if it couldn't be written or shared. */
export async function shareCopy(name: string, [first = '', ...rest]: string[]): Promise<boolean> {
  await clearCopies();
  const path = `${FOLDER}/${name}`;
  try {
    const { uri } = await Filesystem.writeFile({ path, directory, data: first, encoding: Encoding.UTF8, recursive: true });
    for (const data of rest) await Filesystem.appendFile({ path, directory, data, encoding: Encoding.UTF8 });
    await Share.share({ title: 'My Hanasu progress', files: [uri] });
    return true;
  } catch (error) {
    if (error instanceof Error && /cancell?ed/i.test(error.message)) return false;
    throw error;
  } finally {
    // An iPhone is done with the file by now. On Android the app she picked may still be reading
    // it, so it stays until the next save or the next start.
    if (Capacitor.getPlatform() === 'ios') await clearCopies();
  }
}
