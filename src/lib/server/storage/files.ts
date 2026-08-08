export function fileUrl(storedPath: string): string {
	return `/files/${storedPath.replace(/^\/+/, '')}`;
}
