import "../src/utils/env.js";
import crypto from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "../src/utils/db.js";
import Product from "../src/admin/products/model.js";
import Category from "../src/admin/categories/model.js";
import GalleryItem from "../src/admin/gallery/model.js";
import StudentWork from "../src/admin/studentWorks/model.js";
import AdminUser from "../src/admin/auth/model.js";

const demoPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "demo-data.json");
const demo = JSON.parse(await readFile(demoPath, "utf8"));

const countUpserted = results => results.reduce((sum, result) => sum + (result.upsertedCount || 0), 0);

async function seed() {
  await connectDB();

  const productResults = await Promise.all(demo.products.map(product =>
    Product.updateOne(
      { sku: product.sku },
      {
        $set: {
          name: product.name,
          category: product.category,
          price: product.price,
          tag: product.tag || "",
          image: product.image || "",
          sizes: product.sizes || [],
          description: product.description || "",
          sku: product.sku,
          stock: product.stock || 0,
        },
      },
      { upsert: true },
    ),
  ));

  const storedProducts = await Product.find({ sku: { $in: demo.products.map(product => product.sku) } }).lean();
  const productIdByDemoId = new Map(
    demo.products.map(product => [
      product.id,
      storedProducts.find(stored => stored.sku === product.sku)?._id?.toString(),
    ]),
  );

  const categoryResults = await Promise.all(
    [
      ...demo.productCategories.map(name => ({ name, type: "PRODUCT" })),
      ...demo.galleryCategories.map(name => ({ name, type: "GALLERY" })),
    ].map(category =>
      Category.updateOne(
        { name: category.name, type: category.type },
        { $setOnInsert: { name: category.name, type: category.type } },
        { upsert: true },
      ),
    ),
  );

  const galleryResults = await Promise.all(demo.galleryItems.map((item, index) => {
    const linkedProductId = item.productId ? productIdByDemoId.get(item.productId) : undefined;
    return GalleryItem.updateOne(
      { title: item.title, src: item.src },
      {
        $set: {
          src: item.src,
          cat: item.cat,
          title: item.title,
          w: item.w || 1,
          h: item.h || 1,
          productId: linkedProductId || "",
          order: index + 1,
        },
      },
      { upsert: true },
    );
  }));

  const studentWorkResults = await Promise.all(demo.studentWorks.map(work =>
    StudentWork.updateOne(
      { slug: work.slug },
      {
        $set: {
          slug: work.slug,
          num: work.num || "",
          title: work.title,
          student: work.student || "",
          course: work.course || "",
          category: work.category || "",
          image: work.image || "",
          heroImage: work.heroImage || "",
          concept: work.concept || "",
          inspiration: work.inspiration || "",
          images: work.images || [],
        },
      },
      { upsert: true },
    ),
  ));

  const disabledPassword = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10);
  const staffResults = await Promise.all(demo.staff.map(member =>
    AdminUser.updateOne(
      { email: member.email.toLowerCase() },
      {
        $setOnInsert: {
          name: member.name,
          email: member.email.toLowerCase(),
          password: disabledPassword,
          phone: member.phone || "",
          jobTitle: member.jobTitle || "",
          avatar: member.avatar || "",
          role: member.role === "Admin" ? "Admin" : "Staff",
          status: "Inactive",
          mustChangePassword: false,
          legacyStaffId: member.id,
        },
      },
      { upsert: true },
    ),
  ));

  console.log("Demo data seeded:");
  console.log(`  products: ${countUpserted(productResults)} new / ${demo.products.length} expected`);
  console.log(`  categories: ${countUpserted(categoryResults)} new / 11 expected`);
  console.log(`  gallery items: ${countUpserted(galleryResults)} new / ${demo.galleryItems.length} expected`);
  console.log(`  student works: ${countUpserted(studentWorkResults)} new / ${demo.studentWorks.length} expected`);
  console.log(`  staff profiles: ${countUpserted(staffResults)} new / ${demo.staff.length} expected (inactive, no usable password)`);

  await mongoose.disconnect();
}

seed().catch(async error => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
