import { AnimatedList } from "@/components/ui/animated-list";

<AnimatedList aria-label="New orders" interval={900}>
  {orders.map((order) => (
    <OrderRow key={order.id} {...order} />
  ))}
</AnimatedList>
