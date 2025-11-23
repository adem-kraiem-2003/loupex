// components/FormattedDescription.tsx
import React from 'react';

interface FormattedDescriptionProps {
  text: string | undefined;
  className?: string; // Pour permettre des classes Tailwind CSS
}

const FormattedDescription: React.FC<FormattedDescriptionProps> = ({ text, className }) => {
  if (!text) {
    return null;
  }

  // Méthode 1: Convertir les sauts de ligne en <br />
  // C'est la plus simple si vous voulez juste des sauts de ligne.
  const formattedText = text.split('\n').map((line, index) => (
    <React.Fragment key={index}>
      {line}
      {index < text.split('\n').length - 1 && <br />}
    </React.Fragment>
  ));

  // Méthode 2 (alternative): Diviser en paragraphes
  // Utile si vous voulez plus de contrôle sur l'espacement des paragraphes.
  // const paragraphs = text.split('\n\n').map((paragraph, pIndex) => (
  //   <p key={pIndex} className="mb-2 last:mb-0">{paragraph}</p> // Ajoutez mb-2 pour l'espacement entre les paragraphes
  // ));


  return (
    <div className={className}>
      {formattedText} 
      {/* Ou {paragraphs} si vous utilisez la méthode 2 */}
    </div>
  );
};

export default FormattedDescription;