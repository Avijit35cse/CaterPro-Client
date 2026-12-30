# CaterPro Package Image Sources

All package replacement photographs are locally stored WebP assets under `public/images/`.
The package set contains direct Pexels photographs and Pexels-reference-based AI-assisted
composites created specifically for this project. Every source photograph is free under the
[Pexels License](https://www.pexels.com/license/), which permits free use and modification,
including for commercial projects. The composites were visually reviewed to confirm they
contain no restaurant branding, logos, watermarks, promotional text, or identifiable people.

## Package-to-image mapping

| Package | Actual menu focus | Local filename | Pexels source |
| --- | --- | --- | --- |
| Spring Roll & Biryani Social Buffet | Chicken biryani, vegetable spring rolls, spicy chicken, salad, lemon drink | `/images/spring-roll-biryani-social-buffet.webp` | AI-assisted composite from [#30203313](https://www.pexels.com/photo/delicious-grilled-chicken-biryani-platter-30203313/), [#36993478](https://www.pexels.com/photo/delicious-spring-rolls-with-sauce-and-drink-36993478/), [#29850004](https://www.pexels.com/photo/authentic-indian-feast-with-rich-flavors-29850004/) |
| Morog Polao Family Platter | Morog polao, chicken roast, salad, borhani, firni | `/images/morog-polao-family-platter.webp` | AI-assisted composite from [#35552990](https://www.pexels.com/photo/delicious-indian-meal-spread-with-rice-and-sides-35552990/), [#29850004](https://www.pexels.com/photo/authentic-indian-feast-with-rich-flavors-29850004/), [#34870890](https://www.pexels.com/photo/traditional-bengali-yogurt-in-clay-pots-34870890/), [#36993478](https://www.pexels.com/photo/delicious-spring-rolls-with-sauce-and-drink-36993478/), [#38816975](https://www.pexels.com/photo/traditional-bengali-feast-with-rice-and-curry-38816975/) |
| Rohu Fish & Rice Platter | Rohu fish curry, steamed rice, dal, bhorta, tomato chutney | `/images/rohu-fish-rice-platter.webp` | [#36885753](https://www.pexels.com/photo/traditional-indian-thali-with-assorted-dishes-36885753/) (direct Pexels photo) |
| Executive Office Lunch | Vegetable fried rice, grilled chicken, spring rolls, salad, water | `/images/executive-office-lunch.webp` | [#7701619](https://www.pexels.com/photo/7701619/) |
| Kacchi & Jali Kebab Celebration | Kacchi biryani, jali kebab, chicken roast, borhani, firni | `/images/kacchi-jali-kebab-platter.webp` | [#41235676](https://www.pexels.com/photo/delicious-indian-biryani-meal-with-sides-41235676/) |
| Kids Birthday Mini Feast | Chicken pulao, crispy chicken bites, spring rolls, chocolate pastry, fruit juice | `/images/kids-birthday-mini-feast.webp` | AI-assisted composite from [#35552990](https://www.pexels.com/photo/delicious-indian-meal-spread-with-rice-and-sides-35552990/), [#14849252](https://www.pexels.com/photo/finger-food-with-dip-sauce-in-a-plate-14849252/), [#36993478](https://www.pexels.com/photo/delicious-spring-rolls-with-sauce-and-drink-36993478/), [#17822810](https://www.pexels.com/photo/chocolate-cake-for-party-17822810/), [#37106473](https://www.pexels.com/photo/crispy-spring-rolls-platter-with-fresh-garnish-37106473/) |
| Social Event Buffet | Chicken biryani, beef rezala, chicken tikka, gulab jamun, lemon mint drink | `/images/social-event-buffet.webp` | [#29850004](https://www.pexels.com/photo/authentic-indian-feast-with-rich-flavors-29850004/) |
| Traditional Bengali Feast | Plain polao, rui fish kalia, dal, tomato chutney, payesh | `/images/traditional-bengali-feast.webp` | [#38816975](https://www.pexels.com/photo/traditional-bengali-feast-with-rice-and-curry-38816975/) |
| Family Dawat Package | Morog polao, beef bhuna, beguni, mishti doi, borhani | `/images/family-dawat-package.webp` | AI-assisted composite from [#35552990](https://www.pexels.com/photo/delicious-indian-meal-spread-with-rice-and-sides-35552990/), [#34616638](https://www.pexels.com/photo/spicy-mutton-curry-in-bowl-indian-cuisine-34616638/), [#15131224](https://www.pexels.com/photo/beef-chunks-in-grease-15131224/), [#34870890](https://www.pexels.com/photo/traditional-bengali-yogurt-in-clay-pots-34870890/), [#38816975](https://www.pexels.com/photo/traditional-bengali-feast-with-rice-and-curry-38816975/) |
| Corporate Lunch Buffet | Chicken fried rice, chicken chilli, spring rolls, seasonal fruit, water | `/images/corporate-lunch-buffet.webp` | AI-assisted composite from [#17878224](https://www.pexels.com/photo/rice-in-tray-in-kitchen-17878224/), [#37106473](https://www.pexels.com/photo/crispy-spring-rolls-platter-with-fresh-garnish-37106473/), [#32689479](https://www.pexels.com/photo/delicious-buffet-with-meat-and-rice-dishes-32689479/), [#35552990](https://www.pexels.com/photo/delicious-indian-meal-spread-with-rice-and-sides-35552990/), [#32689476](https://www.pexels.com/photo/buffet-style-chicken-curry-dish-presentation-32689476/) |
| Wedding Kacchi & Roast Package | Kacchi biryani, chicken roast, jali kebab, borhani, jorda | `/images/wedding-kacchi-roast-package.webp` | [#18620325](https://www.pexels.com/photo/metal-plate-with-roasted-chicken-and-rice-on-a-table-18620325/) |
| Birthday Celebration Feast | Chicken biryani, chicken roast, salad, firni, soft drinks | `/images/birthday-celebration-feast.webp` | [#30203313](https://www.pexels.com/photo/delicious-grilled-chicken-biryani-platter-30203313/) |

Rows marked **AI-assisted composite** are newly created composite photographs derived from the
listed Pexels reference images, not direct copies of any single stock photo. They were produced
specifically to show each package's actual menu items, then visually reviewed for food accuracy,
sharpness, and absence of logos, text, watermarks, and people.

## Database references

The active package image references live in MongoDB `packages.images` (and optionally
`packages.menuItems[].imageUrl`). `src/lib/package-images.ts` maps the current legacy URLs to
local package assets on the Client so the live catalog renders the new photography without a
database write.

When an authorized maintainer updates the database, replace each package's legacy image URL
with the matching Client asset URL. The current Server package validator accepts absolute
`http://` or `https://` URLs only, so use the deployed Client absolute URL for each asset
(for example `https://cater-pro-client-tau.vercel.app/images/kacchi-jali-kebab-platter.webp`)
unless Server package validation is separately approved to accept root-relative paths.
Do not write to the production database as part of this Client change.
