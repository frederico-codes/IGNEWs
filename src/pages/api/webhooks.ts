import { stripe } from "@/src/services/stripe";
import { NextApiRequest, NextApiResponse } from "next";
import { Readable } from "node:stream";
import Stripe from "stripe";
import { saveSubscription } from "./_lib/manageSubscription";

async function buffer(readble: Readable) {
  const chunks = [];

  for await (const chunk of readble) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }

  return Buffer.concat(chunks);
}

export const config = {
  api: {
    bodyParser: false,
  },
};

const relevantEvents = new Set([
  "checkout.session.completed",
  "customer.subscription.updated",
  "customer.subscription.deleted"

]);

export default async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === "POST") {
    const buf = await buffer(req);
    const secret = req.headers["stripe-signature"];

    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      return res.status(500).send("Webhook secret not configured");
    }

    if (typeof secret !== "string") {
      return res.status(400).send("Invalid Stripe signature");
    }

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(buf, secret, webhookSecret);
    } catch (error) {
      if (error instanceof Error) {
        return res.status(400).send(`Webhook error: ${error.message}`);
      }

      return res.status(400).send("Unknown webhook error");
    }
    const { type } = event;

    if (relevantEvents.has(type)) {
      try {
        switch (type) {
          case "customer.subscription.updated":
          case "customer.subscription.deleted":
            const subscription = event.data.object as Stripe.Subscription
            
            await saveSubscription(
              subscription.id,
              subscription.customer.toString(),
              false
            )

            break
          case "checkout.session.completed": {
            const checkoutSession = event.data
              .object as Stripe.Checkout.Session;

            const subscriptionId = checkoutSession.subscription;
            const customerId = checkoutSession.customer;

            if (
              typeof subscriptionId !== "string" ||
              typeof customerId !== "string"
            ) {
              throw new Error("Invalid subscription or customer ID");
            }

            await saveSubscription(
              subscriptionId, 
              customerId, 
              true
            );

            break;
          }
          default:
            throw new Error("Unhandled event.");
        }
      } catch (err) {
        return res.json({ error: "Webhook handler failed." });
      }
    }

    res.status(200).json({ ok: true });
  } else {
    res.setHeader("Allow", "POST");
    res.status(405).end("Method not allowed");
  }
};
