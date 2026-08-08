import Stripe from 'stripe';
import { config } from '$lib/server/config';

export const stripe = new Stripe(config.stripeSecretKey);
