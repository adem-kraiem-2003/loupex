import CategoryPage from '../components/CategoryPage/CategoryPage';

export default function ChaussuresPage() {
  return (
    <CategoryPage
      title="Chaussures"
      categoryFilters={['Chaussures', 'Chaussures Homme', 'Chaussures Femme']}
      maxPrice={1500}
      showSizes={true}
      showColors={true}
      showBrands={true}
      sizeLabel="Pointures"
      emptyMessage="Aucune chaussure ne correspond à vos critères de recherche."
    />
  );
}
