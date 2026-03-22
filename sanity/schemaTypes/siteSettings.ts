import { defineField, defineType } from "sanity";

export default defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({
      name: "shopName",
      title: "Shop name",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "logo",
      title: "Logo",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "contactEmail",
      title: "Contact email",
      type: "string",
      validation: (Rule) =>
        Rule.custom((val: unknown) => {
          if (val == null || val === "") return true;
          if (typeof val !== "string") return "Invalid value";
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) ? true : "Enter a valid email";
        }),
    }),
    defineField({
      name: "shippingNote",
      title: "Shipping note",
      type: "text",
      rows: 4,
      description: "Shown on checkout / footer (e.g. dispatch timelines).",
    }),
    defineField({
      name: "defaultOgImage",
      title: "Default Open Graph image",
      type: "image",
      description: "Fallback share image when a page has no product image.",
      options: { hotspot: true },
    }),
  ],
  preview: {
    prepare() {
      return { title: "Site settings" };
    },
  },
});
