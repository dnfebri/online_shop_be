import slugify from 'slugify';
import { Product } from 'src/entities/product.entity';

export async function _generateSlug(name: string) {
  const slug = slugify(name, { lower: true });

  let num = 2;
  let uniqueSlug = slug;

  // Check if slug is unique
  while (
    await Product.findOne({
      where: { slug: uniqueSlug },
    })
  ) {
    uniqueSlug = `${slug}-${num}`;
    num++;
  }

  console.log(uniqueSlug);

  return uniqueSlug.toString();
}
