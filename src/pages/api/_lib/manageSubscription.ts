import { fql } from "fauna";
import { fauna } from "../../../services/fauna";
import { stripe } from "../../../services/stripe";

export async function saveSubscription(
  subscriptionId: string,
  customerId: string,
  createAction = false,
) {
  const { data: user } = await fauna.query(
    fql`
      users.user_by_stripe_customer_id(${customerId}).first()
    `,
  );

  if (!user) {
    throw new Error("User not found");
  }

  const subscription = await stripe.subscriptions.retrieve(subscriptionId);

  const subscriptionData = {
    stripe_subscription_id: subscription.id,
    userId: user.id,
    status: subscription.status,
    price_id: subscription.items.data[0].price.id,
  };

  if (createAction) {
    await fauna.query(
      fql`
      subscriptions.create(${subscriptionData})
    `,
    );
  } else {
    await fauna.query(
      fql`
    subscriptions.subscription_by_id(${subscriptionId})
      .first()!
      .replace(${subscriptionData})
  `,
    );
  }
}
