import Stripe from "stripe";
import { version } from '../../package.json'

export const stripe = new Stripe(
  process.env.STRIPE_API_KEY!,
  {
    apiVersion: '2026-11-18.endive',
    appInfo:{
      name:'ignews',
      version: '0.1.0'
    }
  }
)