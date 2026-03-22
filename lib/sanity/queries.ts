export const siteSettingsQuery = `*[_type == "siteSettings" && _id == "siteSettings"][0]{
  shopName,
  contactEmail,
  shippingNote,
  logo,
  defaultOgImage
}`;

export const categoriesQuery = `*[_type == "category"] | order(title asc) {
  _id,
  title,
  slug,
  description,
  image
}`;

export const categoryBySlugQuery = `*[_type == "category" && slug.current == $slug][0]{
  _id,
  title,
  slug,
  description,
  image
}`;

export const productsQuery = `*[_type == "product" && status == "active"] | order(sortOrder asc, name asc) {
  _id,
  name,
  slug,
  shortDescription,
  price,
  compareAtPrice,
  images,
  categories[]->{ _id, title, slug },
  tags,
  unlimitedStock,
  stockQuantity
}`;

export const productsByCategorySlugQuery = `*[_type == "product" && status == "active" && $slug in categories[]->slug.current] | order(sortOrder asc, name asc) {
  _id,
  name,
  slug,
  shortDescription,
  price,
  compareAtPrice,
  images,
  categories[]->{ _id, title, slug },
  tags,
  unlimitedStock,
  stockQuantity
}`;

export const productBySlugQuery = `*[_type == "product" && slug.current == $slug && status == "active"][0]{
  _id,
  name,
  slug,
  shortDescription,
  longDescription,
  price,
  compareAtPrice,
  sku,
  images,
  categories[]->{ _id, title, slug },
  tags,
  unlimitedStock,
  stockQuantity
}`;

export const productIdsQuery = `*[_type == "product" && _id in $ids && status == "active"]{
  _id,
  name,
  slug,
  price,
  unlimitedStock,
  stockQuantity
}`;
