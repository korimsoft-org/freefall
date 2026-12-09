export const DEFAULT_PICTURE_NAME = 'game';
const MENU_SUFFIX = 'menu';

export function framePictureFile(name: string, frame: number): string {
  return `${name}-${frame}.png`;
}

export function menuPictureFile(name: string): string {
  return `${name}-${MENU_SUFFIX}.png`;
}

export function ownPictureFiles(files: string[], name: string): string[] {
  const own: RegExp = new RegExp(`^${name}-(\\d+|${MENU_SUFFIX})\\.png$`);
  return files.filter(file => own.test(file));
}
