import CategoryPage from '../components/CategoryPage/CategoryPage';

export default function VetementsPage() {
  return (
    <CategoryPage
      title="Vêtements"
      categoryFilters={['Vetements']}
      maxPrice={1000}
      showSizes={true}
      showColors={true}
      showBrands={true}
      sizeLabel="Tailles"
      emptyMessage="Aucun vêtement ne correspond à vos critères de recherche."
    />
  );
}
