const rows = [
  ['Urban Step', 'UrbanLux Studio', 'City Series', 'Sneakers', 'Blue', 'Unisex', 'demo-shoe'],
  ['Night Metro', 'District Lab', 'After Hours', 'Boots', 'Black', 'Unisex', 'category-boots'],
  ['Sunday Court', 'Northline', 'Weekend Edit', 'Casual', 'Cream', 'Women', 'category-casual'],
  ['Avenue Runner', 'UrbanLux Studio', 'City Series', 'Sneakers', 'White', 'Men', 'category-sneakers'],
  ['Studio Low', 'District Lab', 'After Hours', 'Sneakers', 'Red', 'Unisex', 'demo-shoe-side'],
  ['Cross Town', 'Northline', 'City Series', 'Casual', 'Blue', 'Men', 'category-casual'],
  ['Night Shift', 'UrbanLux Studio', 'After Hours', 'Boots', 'Black', 'Women', 'category-boots'],
  ['First Light', 'Northline', 'Weekend Edit', 'Sneakers', 'White', 'Unisex', 'category-sneakers'],
  ['Parkside', 'District Lab', 'Weekend Edit', 'Casual', 'Cream', 'Men', 'category-casual'],
  ['Blue Hour', 'District Lab', 'After Hours', 'Sneakers', 'Blue', 'Women', 'demo-shoe'],
  ['West End', 'Northline', 'City Series', 'Boots', 'Black', 'Men', 'category-boots'],
  ['Daybreak', 'UrbanLux Studio', 'Weekend Edit', 'Sneakers', 'White', 'Women', 'category-sneakers'],
];

export const products = rows.map(([name, brand, collection, type, color, gender, artwork], index) => ({
  id: name.toLowerCase().replaceAll(' ', '-'),
  sku: 'DEMO-' + String(index + 1).padStart(3, '0'),
  name, brand, collection, type, color, gender,
  sizes: gender === 'Men' ? [40, 41, 42, 43, 44] : gender === 'Women' ? [36, 37, 38, 39, 40] : [36, 37, 38, 39, 40, 41, 42],
  images: type === 'Sneakers'
    ? [...new Set([artwork, 'demo-shoe-side', 'demo-shoe-detail'])]
    : [artwork],
  featured: index < 4,
}));
