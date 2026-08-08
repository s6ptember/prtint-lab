import { json } from '@sveltejs/kit';
import type { ApiError } from '$lib/types';

export function apiError(status: number, error: string, message: string): Response {
	const body: ApiError = { error, message };

	return json(body, { status });
}
