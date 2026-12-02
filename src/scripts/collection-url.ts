// A collection object's address comes from its title: "Pink Bonnet Doll" -> "pink-bonnet-doll"
export function collectionSlug(title: string): string {
	return title
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '') // "é" -> "e"
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-') // Replaces spaces and punctuation with "-"
		.replace(/^-+|-+$/g, '');
}

// "/collections/pink-bonnet-doll" (no trailing slash)
export function collectionPath(title: string): string {
	return `/collections/${collectionSlug(title)}`;
}
