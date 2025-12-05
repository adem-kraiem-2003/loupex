
import { 
  Mail, 
  Phone, 
  MapPin, 
  Truck,
  RotateCcw
} from 'lucide-react';
import SocialLinks from './shared/SocialLinks';

export default function Footer() {
  

  return (
    <footer className="bg-gradient-to-b from-black to-gray-900 text-white relative overflow-hidden">
      {/* Accent subtil en arrière-plan */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
      
      {/* Section Avantages/Confiance - Simplifiée */}
      <div className="border-b border-white/20 relative z-10">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* Livraison Gratuite */}
            <div className="group flex flex-col items-center text-center p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-all duration-300 border border-white/20">
              <div className="mb-3 p-3 bg-white/20 rounded-full group-hover:bg-white/30 transition-all duration-300">
                <Truck size={24} className="text-white group-hover:scale-110 group-hover:-translate-x-1 transition-all duration-300" />
              </div>
              <h3 className="font-heading font-semibold text-white/90 mb-1">Livraison Gratuite et Rapide</h3>
              <p className="font-body text-white/70 text-sm"> Service de livraison rapide est disponible partout en Tunisie</p>
            </div>

            {/* Retours Gratuits */}
            <div className="group flex flex-col items-center text-center p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-all duration-300 border border-white/20">
              <div className="mb-3 p-3 bg-white/20 rounded-full group-hover:bg-white/30 transition-all duration-300">
                <RotateCcw size={24} className="text-white group-hover:scale-110 group-hover:-rotate-180 transition-all duration-500" />
              </div>
              <h3 className="font-heading font-semibold text-white/90 mb-1">Échange garanti sous 48h</h3>
              <p className="font-body text-white/70 text-sm">Un délai de 48h pour réajuster votre choix</p>
            </div>

            {/* Support Client */}
            <div className="group flex flex-col items-center text-center p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-all duration-300 border border-white/20">
              <div className="mb-3 p-3 bg-white/20 rounded-full group-hover:bg-white/30 transition-all duration-300">
                <Phone size={24} className="text-white group-hover:scale-110 group-hover:rotate-12 group-hover:animate-pulse transition-all duration-300" />
              </div>
              <h3 className="font-heading font-semibold text-white/90 mb-1">Service client</h3>
              <p className="font-body text-white/70 text-sm">Notre équipe est disponible pour répondre a vos questions tous les jours de la semaine </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Principal */}
      <div className="max-w-6xl mx-auto px-4 py-8 relative z-10">
        {/* Layout adaptatif */}
        <div className="flex flex-col items-center text-center space-y-12">
          
          {/* Contact - Éléments horizontaux sur desktop */}
          <div className="w-full">
            <h3 className="font-heading font-bold text-xl mb-6 text-white tracking-tight">
              Contact
            </h3>
            <div className="flex flex-col lg:flex-row lg:justify-center lg:items-start space-y-4 lg:space-y-0 lg:space-x-8">
              {/* Téléphone */}
              <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-3 p-3 rounded-lg hover:bg-white/5 transition-all duration-200">
                <div className="flex items-center justify-center w-10 h-10 bg-white/20 rounded-full">
                  <Phone size={16} className="text-white" />
                </div>
                <div className="text-center">
                  <p className="font-body font-medium text-white/90">01 23 45 67 89</p>
                  <p className="font-body text-white/70 text-sm">Lun-Ven 9h-18h</p>
                </div>
              </div>
              
              {/* Email */}
              <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-3 p-3 rounded-lg hover:bg-white/5 transition-all duration-200">
                <div className="flex items-center justify-center w-10 h-10 bg-white/20 rounded-full">
                  <Mail size={16} className="text-white" />
                </div>
                <div className="text-center">
                  <p className="font-body font-medium text-white/90">contact@loupex.com</p>
                  <p className="font-body text-white/70 text-sm">Réponse sous 24h</p>
                </div>
              </div>
              
              {/* Adresse */}
              <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-3 p-3 rounded-lg hover:bg-white/5 transition-all duration-200">
                <div className="flex items-center justify-center w-10 h-10 bg-white/20 rounded-full">
                  <MapPin size={16} className="text-white" />
                </div>
                <div className="text-center">
                  <p className="font-body font-medium text-white/90">123 Rue de la Mode</p>
                  <p className="font-body text-white/70 text-sm">75001 Paris, France</p>
                </div>
              </div>
            </div>
          </div>

          {/* Réseaux Sociaux - En dessous sur desktop, inchangé sur mobile */}
          <div className="w-full max-w-md">
            <h3 className="font-heading font-bold text-xl mb-6 text-white tracking-tight">
              Suivez-nous
            </h3>
            <SocialLinks 
              variant="mobile" 
              showTitle={false} 
              showDescription={true}
              showCopyright={false} 
              className="flex flex-col items-center"
            />
          </div>
        </div>
      </div>

     

      {/* Copyright - Simplifié pour mobile */}
      <div className="border-t border-white/20 bg-black/40 backdrop-blur-sm relative z-10">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="text-center">
            <p className="font-body text-white/70 text-sm mb-3">
              © 2025 <span className="font-heading font-medium text-white">LOUPEX</span>. Tous droits réservés.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-white/60">
              <a href="#" className="font-body hover:text-white transition-colors duration-200">
                Politique de Confidentialité
              </a>
              <span className="text-white/40">•</span>
              <a href="#" className="font-body hover:text-white transition-colors duration-200">
                Conditions d&apos;Utilisation
              </a>
              <span className="text-white/40">•</span>
              <a href="#" className="font-body hover:text-white transition-colors duration-200">
                Plan du Site
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
