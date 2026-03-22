import { defineField, defineType } from "sanity";

export default defineType({
  name: "product",
  title: "Product",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: { source: "name", maxLength: 96 },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "shortDescription",
      title: "Short description",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required().max(280),
    }),
    defineField({
      name: "longDescription",
      title: "Long description",
      type: "array",
      of: [{ type: "block" }],
    }),
    defineField({
      name: "price",
      title: "Price (INR)",
      type: "number",
      description: "Whole rupees (e.g. 1299). Checkout sends paise to Razorpay.",
      validation: (Rule) => Rule.required().positive().integer(),
    }),
    defineField({
      name: "compareAtPrice",
      title: "Compare-at price (INR)",
      type: "number",
      description: "Optional “was” price for strikethrough display.",
      validation: (Rule) => Rule.positive().integer(),
    }),
    defineField({
      name: "sku",
      title: "SKU",
      type: "string",
    }),
    defineField({
      name: "unlimitedStock",
      title: "Unlimited stock",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "stockQuantity",
      title: "Stock quantity",
      type: "number",
      description: "Ignored when unlimited stock is enabled.",
      initialValue: 0,
      validation: (Rule) => Rule.min(0).integer(),
    }),
    defineField({
      name: "images",
      title: "Images",
      type: "array",
      of: [
        {
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              type: "string",
              title: "Alt text",
            }),
          ],
        },
      ],
      validation: (Rule) => Rule.min(0).max(12),
    }),
    defineField({
      name: "categories",
      title: "Categories",
      type: "array",
      of: [{ type: "reference", to: [{ type: "category" }] }],
    }),
    defineField({
      name: "tags",
      title: "Tags",
      type: "array",
      of: [{ type: "string" }],
      options: { layout: "tags" },
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      options: {
        list: [
          { title: "Active", value: "active" },
          { title: "Draft", value: "draft" },
        ],
        layout: "radio",
      },
      initialValue: "draft",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "sortOrder",
      title: "Sort order",
      type: "number",
      description: "Lower numbers appear first.",
      initialValue: 0,
    }),
  ],
  orderings: [
    { title: "Sort order, Name", name: "sortOrderAsc", by: [{ field: "sortOrder", direction: "asc" }, { field: "name", direction: "asc" }] },
  ],
  preview: {
    select: { title: "name", media: "images.0", status: "status" },
    prepare({ title, media, status }) {
      return {
        title: title ?? "Untitled",
        subtitle: status === "active" ? "Active" : "Draft",
        media,
      };
    },
  },
});
