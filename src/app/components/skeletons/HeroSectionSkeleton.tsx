// src/app/components/skeletons/HeroSectionSkeleton.tsx
import { Skeleton } from "../Skeleton"; // Assurez-vous que le chemin est correct

export function HeroSectionSkeleton() {
  return (
    // Conteneur principal: min-h-screen et p-4 comme le HeroSection réel
    <section className="min-h-screen p-4">
      {/* Grille principale: grid-cols-1 md:grid-cols-5 gap-4 min-h-[80vh] */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 min-h-[80vh]">

        {/* Section Principale Squelette (mimant la grande section gauche) */}
        <div className={`
          relative overflow-hidden rounded-2xl bg-gray-200 dark:bg-gray-800
          aspect-[4/5] md:aspect-auto /* Mobile: 4/5 aspect ratio, Desktop: auto (filled by grid) */
          md:col-span-3 md:row-span-4
          flex flex-col justify-between p-6
        `}>
          {/* Contenu mobile simulé dans le squelette */}
          <div className="relative z-10 flex flex-col justify-between h-full">
            <div className="flex-grow flex flex-col justify-start">
              <Skeleton className="h-8 w-3/4 max-w-[200px] mb-4" /> {/* Titre mobile */}
            </div>
            <div className="flex-grow flex flex-col justify-end">
              <Skeleton className="h-5 w-full mb-6" /> {/* Sous-titre mobile */}
              <div className="flex flex-col gap-3">
                <Skeleton className="h-12 w-full" /> {/* Bouton primaire mobile */}
                <Skeleton className="h-12 w-full" /> {/* Bouton secondaire mobile */}
              </div>
            </div>
          </div>

          {/* Contenu desktop simulé dans le squelette (positionné absolument pour overlay) */}
          {/* Il apparaîtra au-dessus du contenu mobile si l'écran est large */}
          <div className="absolute inset-0 z-20 hidden md:flex flex-col items-center justify-center p-8 text-center">
            <Skeleton className="h-10 w-4/5 max-w-xl mb-6" /> {/* Titre desktop */}
            <Skeleton className="h-6 w-3/4 max-w-lg mb-8" /> {/* Sous-titre desktop */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Skeleton className="h-12 w-40" /> {/* Bouton primaire desktop */}
              <Skeleton className="h-12 w-40" /> {/* Bouton secondaire desktop */}
            </div>
          </div>
        </div>

        {/* Sections Secondaires Squelette (mimant les deux petites sections de droite) */}
        {/* On peut en boucler 2 ou les mettre en dur */}
        {[1, 2].map((i) => (
          <div
            key={i}
            className={`
              relative overflow-hidden rounded-2xl bg-gray-200 dark:bg-gray-800
              aspect-square /* Mobile: aspect 1:1 */
              md:col-span-2 md:row-span-2 /* Desktop: occupe 2 colonnes, 2 lignes */
              flex flex-col justify-end p-6
            `}
          >
            <div className="relative z-10">
              <Skeleton className="h-8 w-2/3 mb-4" /> {/* Nom de la section */}
              <Skeleton className="h-10 w-full" /> {/* Bouton "Voir plus" */}
            </div>
          </div>
        ))}

      </div>
    </section>
  );
}