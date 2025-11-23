export const sizesByCategory: { [key: string]: string[] } = {
  'Vetements': ['32', '34', '36', '38', '40', '42', 'XS', 'S', 'M', 'L', 'XL', 'XXL'],
  'Chaussures': ['34', '35', '36', '37', '38', '39', '40', '41', '42', '43', '44'],
  'Chaussures Homme': ['38', '39', '40', '41', '42', '43', '44', '45', '46'],
  'Chaussures Femme': ['34', '35', '36', '37', '38', '39', '40', '41', '42'],
  'default': ['XS', 'S', 'M', 'L', 'XL', 'XXL']
};

export function getAvailableSizes(category: string): string[] {
  return sizesByCategory[category] || sizesByCategory['default'];
}

export function sortSizes(sizes: string[], category: string): string[] {
  const availableSizes = getAvailableSizes(category);
  return sizes.sort((a, b) => {
    const indexA = availableSizes.indexOf(a);
    const indexB = availableSizes.indexOf(b);
    return indexA - indexB;
  });
}