import { NextApiRequest, NextApiResponse } from "next";
import { stripe } from "../../services/stripe";
import { getSession } from "next-auth/react";
import { fauna } from "../../services/fauna";
import { fql } from "fauna";

export default async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method === "POST") {
    const session = await getSession({ req });

    if (!session?.user?.email) {
      return res.status(401).json({
        error: "Unauthorized",
      });
    }

    const { data: user } = await fauna.query(
      fql`
    users.user_by_email(
      ${session.user.email.toLowerCase()}
    ).first()
  `,
    );

    let customerId = user.stripe_customer_id;

    if (!customerId) {
      const stripeCustomer = await stripe.customers.create({
        email: session.user.email,
      });

      await fauna.query(
        fql`
      users.byId(${user.id})!.update({
        stripe_customer_id: ${stripeCustomer.id}
      })
    `,
      );

      customerId = stripeCustomer.id;
    }

    const stripeCheckoutSession = await stripe.checkout.sessions.create({
      customer: customerId,
      allowed_payment_method_types: ["card"],
      billing_address_collection: "required",
      line_items: [{ price: "price_1UlZDLBek8xulkeJSawfCpA2", quantity: 1 }],
      mode: "subscription",
      allow_promotion_codes: true,
      success_url: process.env.STRIPE_SUCCESS_URL,
      cancel_url: process.env.STRIPE_CANCEL_URL,
    });

    return res.status(200).json({
      url: stripeCheckoutSession.url,
    });
  } else {
    res.setHeader("Allow", "POST");
    res.status(405).end("Method not allowed");
  }
};
