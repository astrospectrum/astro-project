// Only carry IDs across an in-app navigation. The server still decides
// which published photos are available to the viewer.
let selection: { id: number; order: number[]; preview?: string } | undefined;

export function rememberGallery(id: number, order: number[], preview?: string) {
  selection = { id, order, preview };
}

export function gallerySelection(id: number) {
  return selection?.id === id ? selection : undefined;
}

export function orderGallery<T extends { id: number }>(photos: T[], id: number) {
  if (selection?.id !== id) return photos;
  const rank = new Map(selection.order.map((key, i) => [key, i]));
  return [...photos].sort((a, b) => (rank.get(a.id) ?? rank.size) - (rank.get(b.id) ?? rank.size));
}
