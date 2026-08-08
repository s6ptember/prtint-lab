export type Cents = number;

export type ColorView = { id: number; name: string; hex: string };

export type ProductView = {
	id: number;
	slug: string;
	title: string;
	description: string;
	priceCents: Cents;
	glbUrl: string;
	posterUrl: string | null;
};
