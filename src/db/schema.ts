import { pgTable, serial, text, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("visitor"), // admin | artist | visitor
  status: text("status").notNull().default("active"), // active | blocked
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  imageUrl: text("image_url").notNull().default(""),
  icon: text("icon").notNull().default("Sparkles"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const regions = pgTable("regions", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  number: integer("number").notNull().unique(),
  description: text("description").notNull().default(""),
  imageUrl: text("image_url").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const artists = pgTable("artists", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  slug: text("slug").notNull().unique(),
  businessName: text("business_name").notNull(),
  categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
  regionId: integer("region_id").references(() => regions.id, { onDelete: "set null" }),
  bio: text("bio").notNull().default(""),
  businessDesc: text("business_desc").notNull().default(""),
  description: text("description").notNull().default(""),
  shortDescription: text("short_description").notNull().default(""),
  experience: text("experience").notNull().default(""),
  avatarUrl: text("avatar_url").notNull().default(""),
  phone: text("phone").notNull().default(""),
  workPhone: text("work_phone").notNull().default(""),
  instagram: text("instagram").notNull().default(""),
  activityType: text("activity_type").notNull().default("خانگی"), // خانگی | کارگاهی | فروشگاهی | آنلاین
  status: text("status").notNull().default("approved"), // approved | pending | rejected | inactive
  isFeatured: boolean("is_featured").notNull().default(false),
  viewCount: integer("view_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const galleryImages = pgTable("gallery_images", {
  id: serial("id").primaryKey(),
  artistId: integer("artist_id").notNull().references(() => artists.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  caption: text("caption").notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const socialLinks = pgTable("social_links", {
  id: serial("id").primaryKey(),
  artistId: integer("artist_id").notNull().references(() => artists.id, { onDelete: "cascade" }),
  platform: text("platform").notNull(),
  url: text("url").notNull(),
});

export const registrationRequests = pgTable("registration_requests", {
  id: serial("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  businessName: text("business_name").notNull(),
  categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
  regionId: integer("region_id").references(() => regions.id, { onDelete: "set null" }),
  description: text("description").notNull().default(""),
  experience: text("experience").notNull().default(""),
  instagram: text("instagram").notNull().default(""),
  avatarUrl: text("avatar_url").notNull().default(""),
  galleryUrls: jsonb("gallery_urls").$type<string[]>().notNull().default([]),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  rejectReason: text("reject_reason"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const profileViews = pgTable("profile_views", {
  id: serial("id").primaryKey(),
  artistId: integer("artist_id").notNull().references(() => artists.id, { onDelete: "cascade" }),
  viewedAt: timestamp("viewed_at").defaultNow().notNull(),
});

export const siteSettings = pgTable("site_settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull().default(""),
});

export const banners = pgTable("banners", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  imageUrl: text("image_url").notNull().default(""),
  linkUrl: text("link_url").notNull().default("/artists"),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: integer("entity_id"),
  details: text("details").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Digital catalog: content pages reference the canonical artist record, never copies.
export const catalogs = pgTable("catalogs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  coverTitle: text("cover_title").notNull().default("بانوان کارآفرین شهر"),
  coverSubtitle: text("cover_subtitle").notNull().default("هنر زنان، سرمایه شهر"),
  coverImage: text("cover_image").notNull().default(""),
  backTitle: text("back_title").notNull().default("با هم، آینده‌ای روشن‌تر"),
  backDescription: text("back_description").notNull().default("حمایت از کسب‌وکارهای زنان، سرمایه‌گذاری در آینده شهر است."),
  backImage: text("back_image").notNull().default(""),
  template: text("template").notNull().default("classic"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const catalogPages = pgTable("catalog_pages", {
  id: serial("id").primaryKey(),
  catalogId: integer("catalog_id").notNull().references(() => catalogs.id, { onDelete: "cascade" }),
  artistId: integer("artist_id").notNull().references(() => artists.id, { onDelete: "cascade" }),
  sortOrder: integer("sort_order").notNull().default(0),
  pageNumber: integer("page_number").notNull().default(2),
  pageCount: integer("page_count").notNull().default(1),
  template: text("template").notNull().default("classic"),
  isFeatured: boolean("is_featured").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
