"use client";

import { useCart } from "@/components/cart/cart-provider";
import type { ProductCard as ProductCardType } from "@/lib/types";
import { urlFor } from "@/lib/sanity/image";

type Props = {
  product: ProductCardType;
};

export function AddToCartButton({ product }: Props) {
  const { addLine, lines } = useCart();
  const img = product.images?.[0];
  const imageUrl = img?.asset ? urlFor(img).width(200).height(200).url() : undefined;

  const inCart = lines.find((l) => l.productId === product._id);
  const maxQty = product.unlimitedStock ? 99 : Math.max(0, product.stockQuantity);

  const disabled = !product.unlimitedStock && product.stockQuantity < 1;

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        if (disabled) return;
        const nextQty = (inCart?.quantity ?? 0) + 1;
        if (!product.unlimitedStock && nextQty > maxQty) return;
        addLine({
          productId: product._id,
          slug: product.slug.current,
          name: product.name,
          price: product.price,
          imageUrl,
          quantity: 1,
        });
      }}
      className="inline-flex min-h-11 w-full items-center justify-center rounded-sm border-2 border-primary bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-[4px_4px_0_hsl(352_42%_32%_/_0.15)] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_hsl(352_42%_32%_/_0.18)] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:translate-y-0"
    >
      {disabled ? "Out of stock" : inCart ? `Add another (${inCart.quantity} in bag)` : "Add to bag"}
    </button>
  );
}
