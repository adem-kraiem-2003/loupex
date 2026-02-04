## 2025-05-22 - [Optimisation du comparateur memo de ProductGrid]
**Learning:** L'utilisation de `map().join()` dans un comparateur personnalisé `memo` est un anti-pattern de performance car elle alloue de la mémoire et crée des chaînes de caractères sur chaque rendu, même quand les données n'ont pas changé.
**Action:** Toujours préférer une comparaison par boucle (loop-based comparison) pour les tableaux d'objets identifiés par ID. Cela réduit le temps de blocage du thread principal (TBT) et la pression sur le garbage collector.
